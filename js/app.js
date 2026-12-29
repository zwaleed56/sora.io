/**
 * SORA — Storefront Client-Side Application
 * Pure vanilla JavaScript with localStorage persistence.
 */

(function () {
  "use strict";

  const PRODUCTS = window.SORA_PRODUCTS || [];
  const CATEGORIES = ["All", "Lighting", "Desk & Tech", "Home Objects", "Living"];
  const FREE_SHIPPING_THRESHOLD = 150;
  const STANDARD_SHIPPING_COST = 12;
  const EXPRESS_SHIPPING_COST = 18;
  const PROMO_CODES = {
    SORA15: { rate: 0.15, label: "15% off first order" },
    WELCOME10: { rate: 0.1, label: "10% welcome discount" }
  };

  const STORAGE_KEY = "sora_store_state_v1";

  const CATEGORY_COVERS = {
    Lighting: "assets/images/product-lamp.jpg",
    "Desk & Tech": "assets/images/product-speaker.jpg",
    "Home Objects": "assets/images/product-vase.jpg",
    Living: "assets/images/product-throw.jpg"
  };

  // Load persisted state
  function loadPersisted() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return {};
      return JSON.parse(raw);
    } catch {
      return {};
    }
  }

  const saved = loadPersisted();

  const state = {
    category: "All",
    search: "",
    maxPrice: 400,
    sort: "featured",
    selectedFinishes: {}, // { productId: finishIndex }
    cart: Array.isArray(saved.cart) ? saved.cart : [],
    wishlist: Array.isArray(saved.wishlist) ? saved.wishlist : [],
    promoCode: typeof saved.promoCode === "string" ? saved.promoCode : null,
    orders: Array.isArray(saved.orders) ? saved.orders : [],
    quickView: {
      productId: null,
      finishIdx: 0,
      qty: 1,
      tab: "overview"
    },
    checkout: {
      step: 1,
      shippingMethod: "standard",
      shipping: {
        name: "",
        email: "",
        address: "",
        city: "",
        postal: "",
        country: "United States"
      },
      lastOrder: null
    }
  };

  function persist() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          cart: state.cart,
          wishlist: state.wishlist,
          promoCode: state.promoCode,
          orders: state.orders
        })
      );
    } catch {
      // Ignore storage quota errors in restricted browsing modes
    }
  }

  // Helpers
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function fmt(num) {
    return "$" + Number(num).toFixed(num % 1 === 0 ? 0 : 2);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getProduct(id) {
    return PRODUCTS.find((p) => p.id === id);
  }

  function cartItemCount() {
    return state.cart.reduce((sum, item) => sum + item.qty, 0);
  }

  function calcCartTotals(shippingMethod = "standard") {
    let subtotal = 0;
    for (const item of state.cart) {
      const product = getProduct(item.productId);
      if (product) subtotal += product.price * item.qty;
    }

    const promo = state.promoCode ? PROMO_CODES[state.promoCode] : null;
    const discount = promo ? subtotal * promo.rate : 0;
    const afterDiscount = Math.max(0, subtotal - discount);

    let shipping = 0;
    if (afterDiscount > 0) {
      if (shippingMethod === "express") {
        shipping = EXPRESS_SHIPPING_COST;
      } else {
        shipping = afterDiscount >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_COST;
      }
    }

    return {
      subtotal,
      discount,
      afterDiscount,
      shipping,
      total: afterDiscount + shipping,
      promo
    };
  }

  // Toast notifications
  function showToast(message, variant = "default") {
    const container = $("#toastContainer");
    const toast = document.createElement("div");
    toast.className = "toast" + (variant === "accent" ? " accent" : "");
    toast.innerHTML = `<span>${escapeHtml(message)}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
      toast.classList.add("out");
      toast.addEventListener("animationend", () => toast.remove(), { once: true });
    }, 2600);
  }

  // Overlay management
  function closeAllOverlays() {
    $$(".drawer, .modal").forEach((el) => {
      el.classList.remove("open");
      el.setAttribute("aria-hidden", "true");
    });
    $("#backdrop").classList.remove("open");
    document.body.classList.remove("no-scroll");
  }

  function openOverlay(id) {
    closeAllOverlays();
    const el = $("#" + id);
    if (!el) return;
    el.classList.add("open");
    el.setAttribute("aria-hidden", "false");
    $("#backdrop").classList.add("open");
    document.body.classList.add("no-scroll");
  }

  function bumpBadge(id) {
    const el = $("#" + id);
    if (!el) return;
    el.classList.remove("bump");
    void el.offsetWidth;
    el.classList.add("bump");
  }

  function updateHeaderBadges() {
    const cCount = cartItemCount();
    const wCount = state.wishlist.length;

    const cartBadge = $("#cartBadge");
    cartBadge.textContent = cCount;
    cartBadge.classList.toggle("visible", cCount > 0);

    const wishlistBadge = $("#wishlistBadge");
    wishlistBadge.textContent = wCount;
    wishlistBadge.classList.toggle("visible", wCount > 0);

    $("#cartDrawerCount").textContent = `(${cCount})`;
    $("#wishlistDrawerCount").textContent = `(${wCount})`;
  }

  // Rendering: Category Cards
  function renderCategoryCards() {
    const grid = $("#categoryGrid");
    const cats = CATEGORIES.filter((c) => c !== "All");

    grid.innerHTML = cats
      .map((cat) => {
        const count = PRODUCTS.filter((p) => p.category === cat).length;
        return `
          <button class="category-card" data-jump-cat="${escapeHtml(cat)}">
            <img class="category-card-bg" src="${CATEGORY_COVERS[cat]}" alt="${escapeHtml(cat)}" loading="lazy" />
            <div class="category-card-top">
              <span class="category-count">${count} objects</span>
            </div>
            <div class="category-card-bottom">
              <h3>${escapeHtml(cat)}</h3>
              <span class="category-arrow" aria-hidden="true">↗</span>
            </div>
          </button>
        `;
      })
      .join("");
  }

  // Rendering: Filter Pills & Nav Active States
  function renderFilterPills() {
    const pills = $("#categoryPills");
    pills.innerHTML = CATEGORIES.map((cat) => {
      const count = cat === "All" ? PRODUCTS.length : PRODUCTS.filter((p) => p.category === cat).length;
      const active = state.category === cat ? " active" : "";
      return `
        <button class="filter-pill${active}" role="tab" aria-selected="${state.category === cat}" data-filter-cat="${escapeHtml(cat)}">
          ${escapeHtml(cat)} <span style="opacity:0.55;margin-left:3px;">${count}</span>
        </button>
      `;
    }).join("");

    $$(".nav-link[data-nav-cat]").forEach((link) => {
      link.classList.toggle("active", link.dataset.navCat === state.category);
    });
  }

  // Filtering & Sorting
  function getFilteredProducts() {
    const q = state.search.trim().toLowerCase();

    let list = PRODUCTS.filter((p) => {
      if (state.category !== "All" && p.category !== state.category) return false;
      if (p.price > state.maxPrice) return false;
      if (q) {
        const haystack = [p.name, p.subtitle, p.category, p.description, ...(p.tags || [])]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    switch (state.sort) {
      case "price-asc":
        list.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        list.sort((a, b) => b.price - a.price);
        break;
      case "rating":
        list.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
        break;
      case "newest":
        list.sort((a, b) => Number(b.isNew) - Number(a.isNew) || a.featuredRank - b.featuredRank);
        break;
      default:
        list.sort((a, b) => a.featuredRank - b.featuredRank);
    }

    return list;
  }

  // Rendering: Product Grid
  function renderProducts() {
    const grid = $("#productGrid");
    const list = getFilteredProducts();

    $("#resultsCount").textContent = `${list.length} ${list.length === 1 ? "object" : "objects"}`;

    const banner = $("#activeSearchBanner");
    const hasCustomFilter = state.search.trim() !== "" || state.maxPrice < 400;
    banner.classList.toggle("visible", hasCustomFilter);
    if (hasCustomFilter) {
      const parts = [];
      if (state.search.trim()) parts.push(`"${state.search.trim()}"`);
      if (state.maxPrice < 400) parts.push(`under ${fmt(state.maxPrice)}`);
      $("#activeSearchTerm").textContent = parts.join(" · ");
    }

    if (list.length === 0) {
      grid.innerHTML = `
        <div class="empty-state">
          <h3>No matching objects</h3>
          <p>Try widening your price range, switching categories, or clearing your search.</p>
          <button class="btn btn-primary" id="emptyResetBtn">Reset all filters</button>
        </div>
      `;
      const btn = $("#emptyResetBtn");
      if (btn) btn.addEventListener("click", resetFilters);
      return;
    }

    grid.innerHTML = list
      .map((p, idx) => {
        const finishIdx = state.selectedFinishes[p.id] || 0;
        const wished = state.wishlist.includes(p.id);
        const badgeClass = p.badge ? p.badge.toLowerCase() : "";

        return `
          <article class="product-card" style="animation-delay:${Math.min(idx * 40, 280)}ms">
            <div class="product-media" data-open-qv="${p.id}">
              <img src="${p.image}" alt="${escapeHtml(p.name)}" loading="lazy" />
              ${p.badge ? `<span class="product-badge ${badgeClass}">${escapeHtml(p.badge)}</span>` : ""}
              <button
                class="wishlist-toggle${wished ? " active" : ""}"
                data-toggle-wish="${p.id}"
                aria-label="${wished ? "Remove from wishlist" : "Add to wishlist"}"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21.2l7.8-7.8 1-1a5.5 5.5 0 0 0 0-7.8z"></path>
                </svg>
              </button>
              <div class="quick-add-bar">
                <button class="quick-add-btn" data-quick-add="${p.id}">+ Add to Bag</button>
                <button class="quick-view-btn" data-open-qv="${p.id}">Details</button>
              </div>
            </div>

            <div class="product-info">
              <div class="product-meta-top">
                <span>${escapeHtml(p.category)}</span>
                <span class="product-rating">
                  <svg viewBox="0 0 24 24"><polygon points="12 2 15.1 8.3 22 9.3 17 14.1 18.2 21 12 17.8 5.8 21 7 14.1 2 9.3 8.9 8.3 12 2"></polygon></svg>
                  ${p.rating.toFixed(1)}
                </span>
              </div>
              <h3 class="product-title" data-open-qv="${p.id}">${escapeHtml(p.name)}</h3>
              <p class="product-subtitle">${escapeHtml(p.subtitle)}</p>
              <div class="product-bottom-row">
                <div class="price-group">
                  <span>${fmt(p.price)}</span>
                  ${p.compareAtPrice ? `<span class="price-compare">${fmt(p.compareAtPrice)}</span>` : ""}
                </div>
                <div class="swatch-row" role="group" aria-label="Available finishes for ${escapeHtml(p.name)}">
                  ${p.finishes
                    .map(
                      (f, fi) => `
                        <button
                          class="swatch-dot${fi === finishIdx ? " selected" : ""}"
                          style="background-color:${f.hex}"
                          title="${escapeHtml(f.name)}"
                          aria-label="Select finish ${escapeHtml(f.name)}"
                          data-pick-swatch="${p.id}"
                          data-finish-idx="${fi}"
                        ></button>
                      `
                    )
                    .join("")}
                </div>
              </div>
            </div>
          </article>
        `;
      })
      .join("");
  }

  function resetFilters() {
    state.category = "All";
    state.search = "";
    state.maxPrice = 400;
    state.sort = "featured";
    $("#searchInput").value = "";
    $("#priceRange").value = 400;
    $("#priceRangeVal").textContent = "$400";
    $("#sortSelect").value = "featured";
    renderFilterPills();
    renderProducts();
  }

  // Cart Actions
  function addToCart(productId, finishIdx = 0, qty = 1) {
    const product = getProduct(productId);
    if (!product) return;

    const finish = product.finishes[finishIdx] || product.finishes[0];
    const existing = state.cart.find(
      (item) => item.productId === productId && item.finishName === finish.name
    );

    if (existing) {
      existing.qty = Math.min(product.stock, existing.qty + qty);
    } else {
      state.cart.push({
        productId,
        finishName: finish.name,
        qty: Math.min(product.stock, qty)
      });
    }

    persist();
    updateHeaderBadges();
    bumpBadge("cartBadge");
    renderCartDrawer();
    showToast(`Added ${product.name} to bag`);
  }

  function updateCartQty(index, delta) {
    const item = state.cart[index];
    if (!item) return;
    const product = getProduct(item.productId);
    const maxStock = product ? product.stock : 20;
    const next = item.qty + delta;

    if (next <= 0) {
      state.cart.splice(index, 1);
    } else {
      item.qty = Math.min(maxStock, next);
    }

    persist();
    updateHeaderBadges();
    renderCartDrawer();
  }

  function removeCartItem(index) {
    state.cart.splice(index, 1);
    persist();
    updateHeaderBadges();
    renderCartDrawer();
  }

  function renderCartDrawer() {
    const totals = calcCartTotals("standard");
    const meter = $("#shippingMeter");
    const body = $("#cartDrawerBody");
    const footer = $("#cartDrawerFooter");

    // Shipping meter
    const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - totals.afterDiscount);
    const pct = Math.min(100, (totals.afterDiscount / FREE_SHIPPING_THRESHOLD) * 100);
    if (state.cart.length === 0) {
      meter.innerHTML = `Complimentary standard shipping on orders over <strong>${fmt(FREE_SHIPPING_THRESHOLD)}</strong>.`;
    } else if (remaining === 0) {
      meter.innerHTML = `
        <span class="achieved">✓ You've unlocked complimentary standard shipping.</span>
        <div class="shipping-track"><div class="shipping-fill complete" style="width:100%"></div></div>
      `;
    } else {
      meter.innerHTML = `
        Add <strong>${fmt(remaining)}</strong> more for free standard shipping.
        <div class="shipping-track"><div class="shipping-fill" style="width:${pct.toFixed(1)}%"></div></div>
      `;
    }

    // Empty state
    if (state.cart.length === 0) {
      body.innerHTML = `
        <div class="drawer-empty">
          <div class="drawer-empty-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" style="width:24px;height:24px;">
              <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
              <line x1="3" y1="6" x2="21" y2="6"></line>
              <path d="M16 10a4 4 0 0 1-8 0"></path>
            </svg>
          </div>
          <h4>Your bag is empty</h4>
          <p>Explore sculptural lighting, stoneware, and calm desk essentials.</p>
          <button class="btn btn-primary btn-sm" data-close-all>Continue shopping</button>
        </div>
      `;
      footer.innerHTML = "";
      return;
    }

    // Items list
    body.innerHTML = state.cart
      .map((item, idx) => {
        const p = getProduct(item.productId);
        if (!p) return "";
        return `
          <div class="cart-item">
            <div class="cart-item-img">
              <img src="${p.image}" alt="${escapeHtml(p.name)}" />
            </div>
            <div>
              <div class="cart-item-head">
                <div>
                  <div class="cart-item-title">${escapeHtml(p.name)}</div>
                  <div class="cart-item-finish">${escapeHtml(item.finishName)}</div>
                </div>
                <button class="item-remove-btn" data-remove-cart="${idx}">Remove</button>
              </div>
              <div class="cart-item-bottom">
                <div class="qty-stepper" aria-label="Quantity">
                  <button data-cart-qty="${idx}" data-delta="-1" aria-label="Decrease quantity">−</button>
                  <span>${item.qty}</span>
                  <button data-cart-qty="${idx}" data-delta="1" aria-label="Increase quantity">+</button>
                </div>
                <span class="cart-item-price">${fmt(p.price * item.qty)}</span>
              </div>
            </div>
          </div>
        `;
      })
      .join("");

    // Footer totals & promo
    footer.innerHTML = `
      ${
        totals.promo
          ? `
            <div class="promo-applied">
              <span><strong>${escapeHtml(state.promoCode)}</strong> — ${escapeHtml(totals.promo.label)}</span>
              <button id="removePromoBtn" style="font-weight:600;">Remove</button>
            </div>
          `
          : `
            <form class="promo-row" id="promoForm">
              <input type="text" id="promoInput" placeholder="Promo code (e.g. SORA15)" autocomplete="off" />
              <button type="submit" class="btn btn-outline btn-sm">Apply</button>
            </form>
          `
      }
      <div class="summary-lines">
        <div class="summary-line">
          <span>Subtotal</span>
          <span>${fmt(totals.subtotal)}</span>
        </div>
        ${
          totals.discount > 0
            ? `
              <div class="summary-line discount">
                <span>Discount</span>
                <span>−${fmt(totals.discount)}</span>
              </div>
            `
            : ""
        }
        <div class="summary-line">
          <span>Shipping</span>
          <span>${totals.shipping === 0 ? "Free" : fmt(totals.shipping)}</span>
        </div>
        <div class="summary-line total">
          <span>Total</span>
          <span>${fmt(totals.total)}</span>
        </div>
      </div>
      <button class="btn btn-primary btn-block" id="proceedCheckoutBtn">Proceed to Checkout</button>
      <p class="promo-hint">Try <strong>SORA15</strong> (15% off) or <strong>WELCOME10</strong> (10% off)</p>
    `;

    const promoForm = $("#promoForm");
    if (promoForm) {
      promoForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const code = $("#promoInput").value.trim().toUpperCase();
        if (!code) return;
        if (PROMO_CODES[code]) {
          state.promoCode = code;
          persist();
          renderCartDrawer();
          showToast(`Promo code ${code} applied`, "accent");
        } else {
          showToast("Invalid code — try SORA15 or WELCOME10");
        }
      });
    }

    const removePromo = $("#removePromoBtn");
    if (removePromo) {
      removePromo.addEventListener("click", () => {
        state.promoCode = null;
        persist();
        renderCartDrawer();
      });
    }

    $("#proceedCheckoutBtn").addEventListener("click", () => {
      state.checkout.step = 1;
      renderCheckout();
      openOverlay("checkoutModal");
    });
  }

  // Wishlist Actions
  function toggleWishlist(productId) {
    const idx = state.wishlist.indexOf(productId);
    const p = getProduct(productId);
    if (idx === -1) {
      state.wishlist.push(productId);
      bumpBadge("wishlistBadge");
      if (p) showToast(`Saved ${p.name} to wishlist`);
    } else {
      state.wishlist.splice(idx, 1);
      if (p) showToast(`Removed ${p.name} from wishlist`);
    }
    persist();
    updateHeaderBadges();
    renderProducts();
    renderWishlistDrawer();
    if (state.quickView.productId === productId && $("#quickViewModal").classList.contains("open")) {
      renderQuickView();
    }
  }

  function renderWishlistDrawer() {
    const body = $("#wishlistDrawerBody");
    if (state.wishlist.length === 0) {
      body.innerHTML = `
        <div class="drawer-empty">
          <div class="drawer-empty-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" style="width:24px;height:24px;">
              <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21.2l7.8-7.8 1-1a5.5 5.5 0 0 0 0-7.8z"></path>
            </svg>
          </div>
          <h4>No saved objects yet</h4>
          <p>Tap the heart icon on any piece to curate your personal wishlist.</p>
          <button class="btn btn-primary btn-sm" data-close-all>Browse collection</button>
        </div>
      `;
      return;
    }

    body.innerHTML = state.wishlist
      .map((id) => {
        const p = getProduct(id);
        if (!p) return "";
        return `
          <div class="cart-item">
            <div class="cart-item-img" style="cursor:pointer;" data-open-qv="${p.id}">
              <img src="${p.image}" alt="${escapeHtml(p.name)}" />
            </div>
            <div>
              <div class="cart-item-head">
                <div>
                  <div class="cart-item-title" style="cursor:pointer;" data-open-qv="${p.id}">${escapeHtml(p.name)}</div>
                  <div class="cart-item-finish">${escapeHtml(p.category)} · ${fmt(p.price)}</div>
                </div>
                <button class="item-remove-btn" data-toggle-wish="${p.id}">Remove</button>
              </div>
              <div class="cart-item-bottom">
                <button class="btn btn-primary btn-sm" data-move-to-bag="${p.id}">Move to Bag</button>
              </div>
            </div>
          </div>
        `;
      })
      .join("");
  }

  // Quick-View Modal
  function openQuickView(productId) {
    const p = getProduct(productId);
    if (!p) return;
    state.quickView = {
      productId,
      finishIdx: state.selectedFinishes[productId] || 0,
      qty: 1,
      tab: "overview"
    };
    renderQuickView();
    openOverlay("quickViewModal");
  }

  function renderQuickView() {
    const qv = state.quickView;
    const p = getProduct(qv.productId);
    if (!p) return;
    const finish = p.finishes[qv.finishIdx] || p.finishes[0];
    const wished = state.wishlist.includes(p.id);
    const lowStock = p.stock <= 7;

    let tabHtml = "";
    if (qv.tab === "overview") {
      tabHtml = `<p>${escapeHtml(p.description)}</p>`;
    } else if (qv.tab === "specs") {
      tabHtml = `
        <dl class="specs-list">
          ${Object.entries(p.specs)
            .map(([k, v]) => `<div class="specs-row"><dt>${escapeHtml(k)}</dt><dd>${escapeHtml(v)}</dd></div>`)
            .join("")}
        </dl>
      `;
    } else {
      tabHtml = `<p>${escapeHtml(p.care)}</p><p style="margin-top:8px;">Ships within 48 hours in plastic-free molded pulp packaging. Free returns within 30 days.</p>`;
    }

    $("#quickViewContent").innerHTML = `
      <div class="qv-grid">
        <div class="qv-media">
          <img src="${p.image}" alt="${escapeHtml(p.name)}" />
        </div>
        <div class="qv-content">
          <div class="qv-eyebrow">${escapeHtml(p.category)} · ★ ${p.rating.toFixed(1)} (${p.reviewCount} reviews)</div>
          <h2 class="qv-title">${escapeHtml(p.name)}</h2>
          <p class="qv-subtitle">${escapeHtml(p.subtitle)}</p>

          <div class="qv-price-row">
            <div class="price-group">
              <span class="qv-price">${fmt(p.price)}</span>
              ${p.compareAtPrice ? `<span class="price-compare">${fmt(p.compareAtPrice)}</span>` : ""}
            </div>
            <span class="qv-stock${lowStock ? " low" : ""}">
              ${lowStock ? `Only ${p.stock} left` : "In stock · Ready to ship"}
            </span>
          </div>

          <div>
            <div class="qv-option-label">Finish: <strong>${escapeHtml(finish.name)}</strong></div>
            <div class="qv-swatches">
              ${p.finishes
                .map(
                  (f, idx) => `
                    <button class="qv-swatch-btn${idx === qv.finishIdx ? " selected" : ""}" data-qv-finish="${idx}">
                      <span class="qv-swatch-chip" style="background-color:${f.hex}"></span>
                      ${escapeHtml(f.name)}
                    </button>
                  `
                )
                .join("")}
            </div>
          </div>

          <div class="qv-actions">
            <div class="qty-stepper" aria-label="Quantity">
              <button id="qvQtyDec" aria-label="Decrease quantity">−</button>
              <span>${qv.qty}</span>
              <button id="qvQtyInc" aria-label="Increase quantity">+</button>
            </div>
            <button class="btn btn-primary" id="qvAddBtn">Add to Bag — ${fmt(p.price * qv.qty)}</button>
            <button
              class="icon-btn"
              data-toggle-wish="${p.id}"
              style="border:1px solid var(--border);${wished ? "color:var(--accent);border-color:var(--accent);" : ""}"
              aria-label="${wished ? "Remove from wishlist" : "Save to wishlist"}"
            >
              <svg viewBox="0 0 24 24" fill="${wished ? "currentColor" : "none"}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21.2l7.8-7.8 1-1a5.5 5.5 0 0 0 0-7.8z"></path>
              </svg>
            </button>
          </div>

          <div class="qv-tabs">
            <div class="qv-tab-nav" role="tablist">
              <button class="qv-tab-btn${qv.tab === "overview" ? " active" : ""}" data-qv-tab="overview">Overview</button>
              <button class="qv-tab-btn${qv.tab === "specs" ? " active" : ""}" data-qv-tab="specs">Specifications</button>
              <button class="qv-tab-btn${qv.tab === "care" ? " active" : ""}" data-qv-tab="care">Care &amp; Shipping</button>
            </div>
            <div class="qv-tab-panel">${tabHtml}</div>
          </div>
        </div>
      </div>
    `;

    $("#qvQtyDec").addEventListener("click", () => {
      qv.qty = Math.max(1, qv.qty - 1);
      renderQuickView();
    });
    $("#qvQtyInc").addEventListener("click", () => {
      qv.qty = Math.min(p.stock, qv.qty + 1);
      renderQuickView();
    });
    $("#qvAddBtn").addEventListener("click", () => {
      state.selectedFinishes[p.id] = qv.finishIdx;
      addToCart(p.id, qv.finishIdx, qv.qty);
      renderCartDrawer();
      openOverlay("cartDrawer");
    });
  }

  // Multi-Step Simulated Checkout
  function renderCheckout() {
    const co = state.checkout;
    const totals = calcCartTotals(co.shippingMethod);
    const stdCost = totals.afterDiscount >= FREE_SHIPPING_THRESHOLD ? "Free" : fmt(STANDARD_SHIPPING_COST);

    const stepsBar = `
      <div class="checkout-steps">
        <span class="step-pill ${co.step === 1 ? "active" : "done"}">1. Shipping</span>
        <span>→</span>
        <span class="step-pill ${co.step === 2 ? "active" : co.step > 2 ? "done" : ""}">2. Payment</span>
        <span>→</span>
        <span class="step-pill ${co.step === 3 ? "active" : ""}">3. Confirmation</span>
      </div>
    `;

    if (co.step === 1) {
      $("#checkoutContent").innerHTML = `
        ${stepsBar}
        <div class="checkout-notice">
          <strong>Frontend Demo Mode:</strong> No real order is placed and no personal or payment data leaves your browser.
        </div>
        <form id="shippingForm">
          <div class="form-grid">
            <div class="form-field">
              <label for="coName">Full Name</label>
              <input id="coName" required value="${escapeHtml(co.shipping.name)}" placeholder="Clara Lindholm" />
            </div>
            <div class="form-field">
              <label for="coEmail">Email Address</label>
              <input id="coEmail" type="email" required value="${escapeHtml(co.shipping.email)}" placeholder="clara@example.com" />
            </div>
            <div class="form-field full">
              <label for="coAddress">Street Address</label>
              <input id="coAddress" required value="${escapeHtml(co.shipping.address)}" placeholder="42 Bredgade, Apt 3" />
            </div>
            <div class="form-field">
              <label for="coCity">City</label>
              <input id="coCity" required value="${escapeHtml(co.shipping.city)}" placeholder="Copenhagen" />
            </div>
            <div class="form-field">
              <label for="coPostal">Postal Code</label>
              <input id="coPostal" required value="${escapeHtml(co.shipping.postal)}" placeholder="1260" />
            </div>
            <div class="form-field full">
              <label for="coCountry">Country</label>
              <select id="coCountry">
                ${["United States", "United Kingdom", "Canada", "Denmark", "Germany", "Japan", "Australia"]
                  .map((c) => `<option ${co.shipping.country === c ? "selected" : ""}>${c}</option>`)
                  .join("")}
              </select>
            </div>
          </div>

          <div class="shipping-methods">
            <label class="shipping-option${co.shippingMethod === "standard" ? " selected" : ""}">
              <span class="shipping-option-left">
                <input type="radio" name="shipMethod" value="standard" ${co.shippingMethod === "standard" ? "checked" : ""} />
                <span>
                  <strong>Standard Carbon-Neutral</strong>
                  <small>4–6 business days</small>
                </span>
              </span>
              <strong>${stdCost}</strong>
            </label>
            <label class="shipping-option${co.shippingMethod === "express" ? " selected" : ""}">
              <span class="shipping-option-left">
                <input type="radio" name="shipMethod" value="express" ${co.shippingMethod === "express" ? "checked" : ""} />
                <span>
                  <strong>Express Courier</strong>
                  <small>1–2 business days with live tracking</small>
                </span>
              </span>
              <strong>${fmt(EXPRESS_SHIPPING_COST)}</strong>
            </label>
          </div>

          <div class="checkout-actions">
            <button type="button" class="btn btn-outline" id="backToBagBtn">← Back to Bag</button>
            <button type="submit" class="btn btn-primary">Continue to Payment · ${fmt(totals.total)}</button>
          </div>
        </form>
      `;

      $("#backToBagBtn").addEventListener("click", () => openOverlay("cartDrawer"));
      $$("input[name='shipMethod']").forEach((radio) => {
        radio.addEventListener("change", () => {
          co.shipping.name = $("#coName").value;
          co.shipping.email = $("#coEmail").value;
          co.shipping.address = $("#coAddress").value;
          co.shipping.city = $("#coCity").value;
          co.shipping.postal = $("#coPostal").value;
          co.shipping.country = $("#coCountry").value;
          co.shippingMethod = radio.value;
          renderCheckout();
        });
      });

      $("#shippingForm").addEventListener("submit", (e) => {
        e.preventDefault();
        co.shipping = {
          name: $("#coName").value.trim(),
          email: $("#coEmail").value.trim(),
          address: $("#coAddress").value.trim(),
          city: $("#coCity").value.trim(),
          postal: $("#coPostal").value.trim(),
          country: $("#coCountry").value
        };
        co.step = 2;
        renderCheckout();
      });
      return;
    }

    if (co.step === 2) {
      $("#checkoutContent").innerHTML = `
        ${stepsBar}
        <div class="checkout-notice">
          Simulated payment step — enter any sample card digits (e.g. <code>4242 4242 4242 4242</code>).
        </div>
        <div class="receipt-summary" style="margin-bottom:20px;">
          <div class="summary-lines" style="margin-bottom:0;">
            <div class="summary-line"><span>Items (${cartItemCount()})</span><span>${fmt(totals.subtotal)}</span></div>
            ${totals.discount > 0 ? `<div class="summary-line discount"><span>Promo (${escapeHtml(state.promoCode)})</span><span>−${fmt(totals.discount)}</span></div>` : ""}
            <div class="summary-line"><span>Shipping (${co.shippingMethod === "express" ? "Express" : "Standard"})</span><span>${totals.shipping === 0 ? "Free" : fmt(totals.shipping)}</span></div>
            <div class="summary-line total"><span>Total Due</span><span>${fmt(totals.total)}</span></div>
          </div>
        </div>
        <form id="paymentForm">
          <div class="form-grid">
            <div class="form-field full">
              <label for="cardNum">Card Number</label>
              <input id="cardNum" inputmode="numeric" maxlength="19" required placeholder="4242 4242 4242 4242" />
            </div>
            <div class="form-field">
              <label for="cardExp">Expiry (MM/YY)</label>
              <input id="cardExp" maxlength="5" required placeholder="09/28" />
            </div>
            <div class="form-field">
              <label for="cardCvc">Security Code</label>
              <input id="cardCvc" inputmode="numeric" maxlength="4" required placeholder="123" />
            </div>
          </div>
          <div class="checkout-actions">
            <button type="button" class="btn btn-outline" id="backToShipBtn">← Shipping</button>
            <button type="submit" class="btn btn-accent">Place Demo Order · ${fmt(totals.total)}</button>
          </div>
        </form>
      `;

      const cardInput = $("#cardNum");
      cardInput.addEventListener("input", () => {
        const digits = cardInput.value.replace(/\D/g, "").slice(0, 16);
        cardInput.value = digits.replace(/(\d{4})(?=\d)/g, "$1 ");
      });
      const expInput = $("#cardExp");
      expInput.addEventListener("input", () => {
        const digits = expInput.value.replace(/\D/g, "").slice(0, 4);
        expInput.value = digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
      });

      $("#backToShipBtn").addEventListener("click", () => {
        co.step = 1;
        renderCheckout();
      });

      $("#paymentForm").addEventListener("submit", (e) => {
        e.preventDefault();
        const orderId = "SORA-" + Math.floor(100000 + Math.random() * 899999);
        const order = {
          id: orderId,
          date: new Date().toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" }),
          items: state.cart.map((item) => {
            const p = getProduct(item.productId);
            return {
              name: p ? p.name : item.productId,
              finishName: item.finishName,
              qty: item.qty,
              price: p ? p.price : 0
            };
          }),
          shipping: { ...co.shipping },
          shippingMethod: co.shippingMethod,
          subtotal: totals.subtotal,
          discount: totals.discount,
          shippingCost: totals.shipping,
          total: totals.total
        };

        state.orders.unshift(order);
        state.cart = [];
        state.promoCode = null;
        co.lastOrder = order;
        co.step = 3;
        persist();
        updateHeaderBadges();
        renderCartDrawer();
        renderCheckout();
      });
      return;
    }

    // Step 3: Confirmation
    const order = co.lastOrder;
    $("#checkoutContent").innerHTML = `
      ${stepsBar}
      <div class="receipt-box">
        <div class="receipt-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:28px;height:28px;">
            <polyline points="20 6 9 17 4 12"></polyline>
          </svg>
        </div>
        <h4>Thank you, ${escapeHtml(order.shipping.name.split(" ")[0] || "friend")}.</h4>
        <p>Your simulated order <strong>${escapeHtml(order.id)}</strong> has been saved to your local order history. No payment was charged.</p>
        <div class="receipt-summary">
          <div style="font-size:0.78rem;color:var(--ink-muted);text-transform:uppercase;letter-spacing:0.08em;margin-bottom:10px;">
            Order Summary · ${escapeHtml(order.date)}
          </div>
          <div class="summary-lines" style="margin-bottom:0;">
            ${order.items
              .map(
                (i) => `
                  <div class="summary-line">
                    <span>${escapeHtml(i.name)} (${escapeHtml(i.finishName)}) × ${i.qty}</span>
                    <span>${fmt(i.price * i.qty)}</span>
                  </div>
                `
              )
              .join("")}
            ${order.discount > 0 ? `<div class="summary-line discount"><span>Discount</span><span>−${fmt(order.discount)}</span></div>` : ""}
            <div class="summary-line"><span>Shipping</span><span>${order.shippingCost === 0 ? "Free" : fmt(order.shippingCost)}</span></div>
            <div class="summary-line total"><span>Total</span><span>${fmt(order.total)}</span></div>
          </div>
        </div>
        <button class="btn btn-primary" data-close-all>Return to Store</button>
      </div>
    `;
  }

  // Order History Modal
  function renderOrdersModal() {
    const el = $("#ordersContent");
    if (state.orders.length === 0) {
      el.innerHTML = `
        <div class="drawer-empty" style="padding:40px 16px;">
          <h4>No orders yet</h4>
          <p>Orders you place through our simulated checkout will appear here for reference.</p>
          <button class="btn btn-primary btn-sm" data-close-all>Explore Objects</button>
        </div>
      `;
      return;
    }

    el.innerHTML = state.orders
      .map(
        (o) => `
          <div class="order-card">
            <div class="order-card-head">
              <div>
                <strong>${escapeHtml(o.id)}</strong>
                <span style="color:var(--ink-muted);margin-left:8px;">${escapeHtml(o.date)}</span>
              </div>
              <span class="order-status">Confirmed (Demo)</span>
            </div>
            <div class="summary-lines" style="margin-bottom:0;">
              ${o.items
                .map(
                  (i) => `
                    <div class="summary-line">
                      <span>${escapeHtml(i.name)} · ${escapeHtml(i.finishName)} × ${i.qty}</span>
                      <span>${fmt(i.price * i.qty)}</span>
                    </div>
                  `
                )
                .join("")}
              <div class="summary-line total">
                <span>Total</span>
                <span>${fmt(o.total)}</span>
              </div>
            </div>
          </div>
        `
      )
      .join("");
  }

  // Jump to category smoothly
  function jumpToCategory(cat) {
    state.category = cat;
    renderFilterPills();
    renderProducts();
    const target = $("#catalog");
    if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  // Event Wiring
  function bindEvents() {
    // Sticky header shadow
    window.addEventListener(
      "scroll",
      () => {
        $("#siteHeader").classList.toggle("scrolled", window.scrollY > 12);
      },
      { passive: true }
    );

    // Search panel
    const searchPanel = $("#searchPanel");
    const searchInput = $("#searchInput");
    const toggleSearchBtn = $("#toggleSearchBtn");

    function setSearchOpen(open) {
      searchPanel.classList.toggle("open", open);
      searchPanel.setAttribute("aria-hidden", String(!open));
      toggleSearchBtn.setAttribute("aria-expanded", String(open));
      if (open) setTimeout(() => searchInput.focus(), 60);
    }

    toggleSearchBtn.addEventListener("click", () => {
      setSearchOpen(!searchPanel.classList.contains("open"));
    });
    $("#closeSearchBtn").addEventListener("click", () => setSearchOpen(false));
    $("#searchClearBtn").addEventListener("click", () => {
      searchInput.value = "";
      state.search = "";
      renderProducts();
      searchInput.focus();
    });

    let searchTimer;
    searchInput.addEventListener("input", () => {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => {
        state.search = searchInput.value;
        renderProducts();
      }, 120);
    });

    searchInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        state.search = searchInput.value;
        renderProducts();
        setSearchOpen(false);
        $("#catalog").scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });

    // Price range & sort
    $("#priceRange").addEventListener("input", (e) => {
      state.maxPrice = Number(e.target.value);
      $("#priceRangeVal").textContent = fmt(state.maxPrice);
      renderProducts();
    });

    $("#sortSelect").addEventListener("change", (e) => {
      state.sort = e.target.value;
      renderProducts();
    });

    $("#resetFiltersBtn").addEventListener("click", resetFilters);

    // Header & footer drawers/modals
    $("#openMobileMenuBtn").addEventListener("click", () => openOverlay("mobileNavDrawer"));
    $("#openCartBtn").addEventListener("click", () => {
      renderCartDrawer();
      openOverlay("cartDrawer");
    });
    $("#footerCartBtn").addEventListener("click", () => {
      renderCartDrawer();
      openOverlay("cartDrawer");
    });
    $("#openWishlistBtn").addEventListener("click", () => {
      renderWishlistDrawer();
      openOverlay("wishlistDrawer");
    });
    $("#footerWishlistBtn").addEventListener("click", () => {
      renderWishlistDrawer();
      openOverlay("wishlistDrawer");
    });
    $("#openOrdersBtn").addEventListener("click", () => {
      renderOrdersModal();
      openOverlay("ordersModal");
    });
    $("#footerOrdersBtn").addEventListener("click", () => {
      renderOrdersModal();
      openOverlay("ordersModal");
    });
    $("#mobileOrdersBtn").addEventListener("click", () => {
      renderOrdersModal();
      openOverlay("ordersModal");
    });

    $("#heroFeaturedCard").addEventListener("click", () => openQuickView("sora-solis-lamp"));
    $("#backdrop").addEventListener("click", closeAllOverlays);

    // Newsletter form
    $("#newsletterForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const input = $("#newsletterEmail");
      if (!input.value.trim()) return;
      input.value = "";
      showToast("Subscribed! Use code WELCOME10 for 10% off.", "accent");
    });

    // Global delegated clicks
    document.addEventListener("click", (e) => {
      const closeBtn = e.target.closest("[data-close-all]");
      if (closeBtn) {
        closeAllOverlays();
        return;
      }

      const navCat = e.target.closest("[data-nav-cat]");
      if (navCat) {
        e.preventDefault();
        jumpToCategory(navCat.dataset.navCat);
        return;
      }

      const mobileCat = e.target.closest("[data-mobile-cat]");
      if (mobileCat) {
        closeAllOverlays();
        jumpToCategory(mobileCat.dataset.mobileCat);
        return;
      }

      const jumpCat = e.target.closest("[data-jump-cat]");
      if (jumpCat) {
        jumpToCategory(jumpCat.dataset.jumpCat);
        return;
      }

      const filterCat = e.target.closest("[data-filter-cat]");
      if (filterCat) {
        state.category = filterCat.dataset.filterCat;
        renderFilterPills();
        renderProducts();
        return;
      }

      const wishBtn = e.target.closest("[data-toggle-wish]");
      if (wishBtn) {
        e.stopPropagation();
        toggleWishlist(wishBtn.dataset.toggleWish);
        return;
      }

      const swatchBtn = e.target.closest("[data-pick-swatch]");
      if (swatchBtn) {
        e.stopPropagation();
        const pid = swatchBtn.dataset.pickSwatch;
        state.selectedFinishes[pid] = Number(swatchBtn.dataset.finishIdx);
        renderProducts();
        return;
      }

      const quickAdd = e.target.closest("[data-quick-add]");
      if (quickAdd) {
        e.stopPropagation();
        const pid = quickAdd.dataset.quickAdd;
        addToCart(pid, state.selectedFinishes[pid] || 0, 1);
        return;
      }

      const openQv = e.target.closest("[data-open-qv]");
      if (openQv) {
        openQuickView(openQv.dataset.openQv);
        return;
      }

      const moveBag = e.target.closest("[data-move-to-bag]");
      if (moveBag) {
        const pid = moveBag.dataset.moveToBag;
        addToCart(pid, state.selectedFinishes[pid] || 0, 1);
        state.wishlist = state.wishlist.filter((id) => id !== pid);
        persist();
        updateHeaderBadges();
        renderProducts();
        renderWishlistDrawer();
        return;
      }

      const cartQtyBtn = e.target.closest("[data-cart-qty]");
      if (cartQtyBtn) {
        updateCartQty(Number(cartQtyBtn.dataset.cartQty), Number(cartQtyBtn.dataset.delta));
        return;
      }

      const removeCartBtn = e.target.closest("[data-remove-cart]");
      if (removeCartBtn) {
        removeCartItem(Number(removeCartBtn.dataset.removeCart));
        return;
      }

      const qvFinish = e.target.closest("[data-qv-finish]");
      if (qvFinish) {
        state.quickView.finishIdx = Number(qvFinish.dataset.qvFinish);
        renderQuickView();
        return;
      }

      const qvTab = e.target.closest("[data-qv-tab]");
      if (qvTab) {
        state.quickView.tab = qvTab.dataset.qvTab;
        renderQuickView();
      }
    });

    // Keyboard ESC closes overlays & search
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeAllOverlays();
        setSearchOpen(false);
      }
    });
  }

  // Initialize
  function init() {
    renderCategoryCards();
    renderFilterPills();
    renderProducts();
    updateHeaderBadges();
    renderCartDrawer();
    renderWishlistDrawer();
    bindEvents();
  }

  init();
})();
