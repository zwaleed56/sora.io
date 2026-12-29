/**
 * SORA — Curated Product Catalog
 * Static frontend dataset (no backend required).
 * Every product image matches its real studio photograph in assets/images/.
 */

window.SORA_PRODUCTS = [
  {
    id: "sora-solis-lamp",
    name: "Solis Ceramic Lamp",
    subtitle: "Textured stoneware base & linen drum shade",
    category: "Lighting",
    price: 185,
    compareAtPrice: null,
    badge: "Bestseller",
    rating: 4.9,
    reviewCount: 142,
    stock: 9,
    isNew: false,
    featuredRank: 1,
    image: "assets/images/product-lamp.jpg",
    finishes: [
      { name: "Warm Chalk / Linen", hex: "#E6DFD2" },
      { name: "Raw Sand", hex: "#D2C5B1" },
      { name: "Kiln Charcoal", hex: "#4D4943" }
    ],
    description:
      "A calm architectural table lamp shaped from raw matte ceramic clay and topped with a woven unbleached linen shade. Casts a diffused, glare-free warm glow ideal for oak credenzas, reading nooks, and quiet bedrooms.",
    specs: {
      Dimensions: "24 cm Ø × 38 cm H",
      Materials: "Hand-finished stoneware ceramic, Belgian linen shade, solid brass socket",
      Light: "Warm LED 2700K E26/E27 bulb included · 450 lm",
      Cord: "2.0 m braided ivory textile cable with inline toggle",
      Origin: "Finished in Copenhagen"
    },
    care: "Dust shade gently with a dry lint brush or soft cloth. Wipe ceramic base with a slightly damp microfiber cloth.",
    tags: ["lamp", "lighting", "ceramic", "linen", "table", "warm", "living"]
  },
  {
    id: "sora-kuro-speaker",
    name: "Monolith Wireless Speaker",
    subtitle: "Bead-blasted aluminum acoustic cylinder",
    category: "Desk & Tech",
    price: 240,
    compareAtPrice: 280,
    badge: "Sale",
    rating: 4.8,
    reviewCount: 98,
    stock: 14,
    isNew: false,
    featuredRank: 2,
    image: "assets/images/product-speaker.jpg",
    finishes: [
      { name: "Bead-Blasted Silver", hex: "#C8C8C4" },
      { name: "Anodized Graphite", hex: "#3A3936" }
    ],
    description:
      "Precision-formed aluminum and finely woven acoustic mesh deliver effortless 360° sound without visual clutter. Engineered for balanced, room-filling clarity at whisper-soft morning volumes or evening gatherings.",
    specs: {
      Dimensions: "12.8 cm Ø × 17.6 cm H",
      Materials: "Recycled anodized aluminum, woven metallic grille, matte silicone base",
      Audio: "360° dual-driver + passive radiator · AirPlay 2 & Bluetooth 5.3",
      Power: "USB-C power / 16 hr integrated battery backup",
      Weight: "940 g"
    },
    care: "Clean outer casing with a soft dry lint-free cloth. Avoid moisture directly on the acoustic grille.",
    tags: ["speaker", "audio", "bluetooth", "aluminum", "tech", "music", "wireless"]
  },
  {
    id: "sora-kumo-vase",
    name: "Sabi Textured Vessel",
    subtitle: "Hand-built matte stoneware floor & shelf vase",
    category: "Home Objects",
    price: 78,
    compareAtPrice: null,
    badge: "New",
    rating: 4.9,
    reviewCount: 64,
    stock: 7,
    isNew: true,
    featuredRank: 3,
    image: "assets/images/product-vase.jpg",
    finishes: [
      { name: "Speckled Oat", hex: "#D7CFC2" },
      { name: "Raw Chalk", hex: "#EDEAE2" },
      { name: "Kiln Ash", hex: "#8B857B" }
    ],
    description:
      "Sculpted by hand from iron-rich stoneware clay with tactile organic facets. Designed to stand beautifully empty as a quiet architectural object or paired with a single sculptural dried branch.",
    specs: {
      Dimensions: "16 cm Ø × 26 cm H (6.5 cm neck)",
      Materials: "High-fired stoneware clay, waterproof clear interior glaze",
      Finish: "Raw speckled matte exterior, cork base pads",
      Weight: "1.1 kg",
      Origin: "Handcrafted in Mino, Japan"
    },
    care: "Hand wash interior with lukewarm water. Natural surface dimpling and clay flecks make every piece one of a kind.",
    tags: ["vase", "ceramic", "stoneware", "decor", "minimal", "shelf", "pottery", "branch"]
  },
  {
    id: "sora-kanso-desklamp",
    name: "Cantilever Studio Lamp",
    subtitle: "Matte black machined aluminum task light",
    category: "Lighting",
    price: 215,
    compareAtPrice: null,
    badge: "Limited",
    rating: 4.9,
    reviewCount: 76,
    stock: 5,
    isNew: true,
    featuredRank: 4,
    image: "assets/images/product-desklamp.jpg",
    finishes: [
      { name: "Matte Obsidian", hex: "#232321" },
      { name: "Warm Bronze", hex: "#5A4A3E" }
    ],
    description:
      "A razor-clean drafting silhouette milled from extruded aluminum with a weighted circular base and articulating spotlight head. Directs crisp, high-CRI light exactly over notebooks and keyboards without screen glare.",
    specs: {
      Dimensions: "16 cm base Ø × 42 cm reach × 46 cm H",
      Materials: "CNC-machined anodized aluminum, powder-coated steel counterweight",
      Light: "High-CRI 95+ LED · 3000K warm white · stepless dimming",
      Cord: "1.9 m matte black fabric cord",
      Warranty: "3-year studio lighting warranty"
    },
    care: "Wipe anodized surfaces with a dry microfiber cloth. Do not use solvent-based cleaners.",
    tags: ["lamp", "desk", "lighting", "black", "aluminum", "task", "office", "workspace"]
  },
  {
    id: "sora-nori-throw",
    name: "Loom Merino Throw",
    subtitle: "Chunky organic wool & cotton blanket",
    category: "Living",
    price: 145,
    compareAtPrice: null,
    badge: "Bestseller",
    rating: 5.0,
    reviewCount: 83,
    stock: 11,
    isNew: false,
    featuredRank: 5,
    image: "assets/images/product-throw.jpg",
    finishes: [
      { name: "Oatmeal", hex: "#DDD2C0" },
      { name: "Warm Clay", hex: "#B5856B" },
      { name: "Moss Grey", hex: "#8E9186" }
    ],
    description:
      "Woven on heritage shuttle looms from 60% mulesing-free extra-fine merino wool and 40% combed organic cotton. Breathable yet deeply comforting, with hand-twisted fringe tassels that drape effortlessly across sofa arms.",
    specs: {
      Dimensions: "140 × 195 cm (including 4 cm fringe)",
      Materials: "60% Extra-fine Merino wool, 40% Organic cotton",
      Weight: "950 g",
      Certification: "OEKO-TEX Standard 100",
      Origin: "Woven in Lithuania"
    },
    care: "Air regularly to refresh natural fibers. Dry clean or gently hand wash cold with wool detergent and dry flat.",
    tags: ["throw", "blanket", "wool", "merino", "sofa", "textile", "cozy", "living"]
  },
  {
    id: "sora-pour-kettle",
    name: "Kanso Pour-Over Kettle",
    subtitle: "Enamel gooseneck kettle with oak handle",
    category: "Living",
    price: 118,
    compareAtPrice: null,
    badge: "New",
    rating: 4.9,
    reviewCount: 41,
    stock: 6,
    isNew: true,
    featuredRank: 6,
    image: "assets/images/product-kettle.jpg",
    finishes: [
      { name: "Matte Cream / Oak", hex: "#EDE8DE" },
      { name: "Satin Black / Walnut", hex: "#2F2E2B" }
    ],
    description:
      "Balanced for a slow, deliberate morning pour. The precision-curved gooseneck spout provides effortless laminar flow over coffee blooms and loose-leaf teas, paired with a hand-turned white oak handle and lid finial.",
    specs: {
      Capacity: "900 ml (recommended fill 750 ml)",
      Materials: "Enamel-coated stainless steel, solid white oak handle",
      Compatibility: "Induction, gas, ceramic, and electric stovetops",
      Weight: "690 g empty"
    },
    care: "Hand wash only and dry thoroughly after use. Avoid dishwasher to preserve the turned oak finish.",
    tags: ["kettle", "coffee", "tea", "kitchen", "pour-over", "enamel", "living", "oak"]
  },
  {
    id: "sora-arc-charger",
    name: "Terrazzo Charging Pad",
    subtitle: "Weighted composite stone Qi2 wireless charger",
    category: "Desk & Tech",
    price: 88,
    compareAtPrice: 105,
    badge: "Sale",
    rating: 4.8,
    reviewCount: 88,
    stock: 16,
    isNew: false,
    featuredRank: 7,
    image: "assets/images/product-charger.jpg",
    finishes: [
      { name: "Speckled Stone", hex: "#D6D3CB" },
      { name: "Slate Basalt", hex: "#4D4D4A" }
    ],
    description:
      "Replaces glossy plastic tech clutter with a cool, weighted disk of matte terrazzo stone. Delivers up to 15W Qi2 magnetic wireless charging while staying firmly planted on oak desks and bedside tables.",
    specs: {
      Dimensions: "10.2 cm Ø × 1.1 cm H",
      Materials: "Mineral terrazzo composite, non-slip microsuede underside",
      Power: "Qi2 15W certified fast wireless charging",
      Included: "1.8 m braided linen USB-C cable"
    },
    care: "Wipe gently with a soft dry cloth. Avoid harsh chemical sprays on mineral stone finish.",
    tags: ["charger", "wireless", "terrazzo", "stone", "desk", "tech", "qi2", "magsafe"]
  },
  {
    id: "sora-terra-diffuser",
    name: "Terra Reed Diffuser",
    subtitle: "Fluted matte clay vessel & hinoki oil blend",
    category: "Home Objects",
    price: 62,
    compareAtPrice: null,
    badge: "Bestseller",
    rating: 4.9,
    reviewCount: 92,
    stock: 18,
    isNew: false,
    featuredRank: 8,
    image: "assets/images/product-diffuser.jpg",
    finishes: [
      { name: "Terracotta / Hinoki", hex: "#B0745A" },
      { name: "Raw Sand / Vetiver", hex: "#C8BBA8" }
    ],
    description:
      "A fluted architectural ceramic vessel filled with botanical oil blending Japanese hinoki cypress, dry cedarwood, bergamot peel, and soft amber moss. Includes charcoal fiber reeds for subtle diffusion up to 16 weeks.",
    specs: {
      Volume: "200 ml botanical oil (refillable)",
      Dimensions: "8.4 cm Ø × 13.5 cm H (reeds 26 cm)",
      Notes: "Top: Bergamot · Heart: Hinoki, Cypress · Base: Vetiver, Cedar",
      Longevity: "Approx. 14–16 weeks continuous fragrance"
    },
    care: "Flip reeds every 10–14 days for a brighter scent profile. Set on a stone tray or coaster to protect timber.",
    tags: ["diffuser", "scent", "terracotta", "fragrance", "home", "hinoki", "ceramic"]
  },
  {
    id: "sora-stone-tray",
    name: "Cairn Travertine Tray",
    subtitle: "Solid carved valet & coffee table organizer",
    category: "Living",
    price: 84,
    compareAtPrice: null,
    badge: null,
    rating: 4.8,
    reviewCount: 59,
    stock: 13,
    isNew: false,
    featuredRank: 9,
    image: "assets/images/product-tray.jpg",
    finishes: [
      { name: "Honed Beige Travertine", hex: "#D6CAB6" },
      { name: "Silver Travertine", hex: "#B8B5AE" }
    ],
    description:
      "Milled from a single solid block of Italian travertine with naturally open pores and soft chamfered walls. Anchors everyday essentials—keys, fragrance, watch, or morning espresso—with architectural calm and weight.",
    specs: {
      Dimensions: "28 × 14 × 2.2 cm",
      Materials: "100% solid honed Italian travertine, cork underside pads",
      Weight: "1.45 kg",
      Finish: "Matte water-resistant mineral sealer"
    },
    care: "Wipe spills promptly with a damp cloth. Avoid acidic cleaners (vinegar, citrus) on natural limestone.",
    tags: ["tray", "travertine", "stone", "organizer", "valet", "living", "table"]
  },
  {
    id: "sora-folio-set",
    name: "Atelier Journal & Brass Pen",
    subtitle: "Clothbound linen notebook & machined pen set",
    category: "Desk & Tech",
    price: 68,
    compareAtPrice: null,
    badge: "New",
    rating: 4.9,
    reviewCount: 55,
    stock: 20,
    isNew: true,
    featuredRank: 10,
    image: "assets/images/product-notebook.jpg",
    finishes: [
      { name: "Natural Linen / Raw Brass", hex: "#E4DDD0" },
      { name: "Charcoal Cloth / Brass", hex: "#3D3B37" }
    ],
    description:
      "Paired for tactile daily thinking. A lay-flat hardcover notebook wrapped in raw woven bookcloth holds 192 pages of fountain-pen-friendly Japanese paper, matched with a weighted solid brass rollerball pen.",
    specs: {
      Notebook: "A5 (14.8 × 21 cm) · 192 numbered dot-grid pages · 110 gsm",
      Pen: "Machined unlacquered solid brass · Schmidt P900 refill",
      Binding: "Smyth-sewn lay-flat linen hardcover",
      Origin: "Made in Japan & Germany"
    },
    care: "Keep linen cover dry. The raw brass pen naturally deepens in patina with everyday handling.",
    tags: ["notebook", "journal", "pen", "brass", "linen", "desk", "stationery", "tech"]
  },
  {
    id: "sora-ceramic-mug",
    name: "Haku Ceramic Espresso Mug",
    subtitle: "Raw clay dipped speckled stoneware cup",
    category: "Home Objects",
    price: 34,
    compareAtPrice: null,
    badge: null,
    rating: 4.8,
    reviewCount: 112,
    stock: 24,
    isNew: false,
    featuredRank: 11,
    image: "assets/images/product-mug.jpg",
    finishes: [
      { name: "Speckled Milk / Raw Clay", hex: "#E3DDD2" },
      { name: "Warm Slate", hex: "#7C7973" }
    ],
    description:
      "Comfortably weighted for slow morning rituals. Wheel-thrown from toasted stoneware, half-dipped in a satin speckled cream glaze that contrasts softly against the unglazed earthy clay foot.",
    specs: {
      Capacity: "240 ml (8 oz)",
      Dimensions: "8.2 cm Ø × 7.6 cm H",
      Materials: "High-fired speckled stoneware",
      Safety: "Microwave & dishwasher safe (top rack)"
    },
    care: "Rinse coffee residue promptly to preserve the matte interior sheen. Safe for everyday dishwasher cycles.",
    tags: ["mug", "cup", "coffee", "ceramic", "espresso", "stoneware", "kitchen", "home"]
  },
  {
    id: "sora-linen-monographs",
    name: "Quiet Forms Monograph Trio",
    subtitle: "Three clothbound architectural study volumes",
    category: "Home Objects",
    price: 110,
    compareAtPrice: null,
    badge: null,
    rating: 4.7,
    reviewCount: 38,
    stock: 10,
    isNew: false,
    featuredRank: 12,
    image: "assets/images/product-books.jpg",
    finishes: [
      { name: "Sand / Stone / Oat", hex: "#D5CEC0" }
    ],
    description:
      "A curated three-volume hardcover set exploring Scandinavian timber joinery, Japanese light theory, and minimalist plaster interiors. Bound in tonal raw book linen without loud spine typography.",
    specs: {
      Format: "3 hardcover volumes · 26 × 19 cm each",
      Pages: "216–240 matte archival pages per volume",
      Cover: "Unbleached woven linen board, blind-debossed spine",
      Weight: "2.8 kg complete set"
    },
    care: "Dust with a soft brush. Store flat on credenzas or upright away from harsh direct sunlight.",
    tags: ["books", "monograph", "linen", "decor", "coffee table", "architecture", "home"]
  }
];
