import type { Product, StockMovement, DeviceInfo } from "@/types/domain";

const now = new Date();
const iso = (offsetMin: number) =>
  new Date(now.getTime() - offsetMin * 60_000).toISOString();

const bdt = (amount: number) => ({ amount, currency: "BDT" as const });

// =========================================================
// Seed products: realistic Bangladeshi grocery items.
// Aliases include banglish + common store terms.
// =========================================================
export const seedProducts: Product[] = [
  {
    id: "p_chal_miniket",
    sku: "RC-MNK-25",
    names: {
      bn: "মিনিকেট চাল",
      en: "Miniket Rice",
      aliases: ["miniket", "miniket chal", "চাল", "rice"]
    },
    category: "চাল ও ডাল",
    unit: "kg",
    emoji: "🍚",
    sellingPrice: bdt(78),
    costPrice: bdt(72),
    reorderLevel: 20,
    createdAt: iso(60 * 24 * 30),
    updatedAt: iso(60 * 5)
  },
  {
    id: "p_chal_najirshail",
    sku: "RC-NJR-25",
    names: {
      bn: "নাজিরশাইল চাল",
      en: "Najirshail Rice",
      aliases: ["najirshail", "najirsail", "চাল", "rice"]
    },
    category: "চাল ও ডাল",
    unit: "kg",
    emoji: "🍚",
    sellingPrice: bdt(85),
    reorderLevel: 15,
    createdAt: iso(60 * 24 * 30),
    updatedAt: iso(60 * 12)
  },
  {
    id: "p_dal_mosur",
    sku: "DL-MSR-1",
    names: {
      bn: "মসুর ডাল",
      en: "Red Lentil",
      aliases: ["mosur", "moshur", "lentil", "dal", "ডাল"]
    },
    category: "চাল ও ডাল",
    unit: "kg",
    emoji: "🟠",
    sellingPrice: bdt(135),
    reorderLevel: 10,
    createdAt: iso(60 * 24 * 60),
    updatedAt: iso(60 * 30)
  },
  {
    id: "p_tel_soyabean",
    sku: "OL-SOY-5",
    names: {
      bn: "সয়াবিন তেল",
      en: "Soybean Oil",
      aliases: ["soyabean", "soybean", "tel", "oil", "তেল"]
    },
    category: "তেল ও ঘি",
    unit: "L",
    emoji: "🛢️",
    sellingPrice: bdt(170),
    reorderLevel: 12,
    createdAt: iso(60 * 24 * 90),
    updatedAt: iso(60 * 2)
  },
  {
    id: "p_chini",
    sku: "SG-WHT-1",
    names: {
      bn: "চিনি",
      en: "Sugar",
      aliases: ["chini", "sugar", "cheeni"]
    },
    category: "মসলা ও কাঁচামাল",
    unit: "kg",
    emoji: "🍬",
    sellingPrice: bdt(125),
    reorderLevel: 8,
    createdAt: iso(60 * 24 * 30),
    updatedAt: iso(60 * 60 * 6)
  },
  {
    id: "p_morich_kacha",
    sku: "VG-CHL-G",
    names: {
      bn: "কাঁচা মরিচ",
      en: "Green Chili",
      aliases: ["kacha morich", "kacca moris", "morich", "chili", "green chili"]
    },
    category: "শাকসবজি",
    unit: "kg",
    emoji: "🌶️",
    sellingPrice: bdt(80),
    reorderLevel: 3,
    createdAt: iso(60 * 24 * 7),
    updatedAt: iso(60 * 30)
  },
  {
    id: "p_piaj",
    sku: "VG-ONI-L",
    names: {
      bn: "পেঁয়াজ",
      en: "Onion",
      aliases: ["piaj", "peyaj", "onion"]
    },
    category: "শাকসবজি",
    unit: "kg",
    emoji: "🧅",
    sellingPrice: bdt(70),
    reorderLevel: 10,
    createdAt: iso(60 * 24 * 14),
    updatedAt: iso(60 * 90)
  },
  {
    id: "p_aloo",
    sku: "VG-POT-L",
    names: {
      bn: "আলু",
      en: "Potato",
      aliases: ["aloo", "alu", "potato"]
    },
    category: "শাকসবজি",
    unit: "kg",
    emoji: "🥔",
    sellingPrice: bdt(40),
    reorderLevel: 15,
    createdAt: iso(60 * 24 * 14),
    updatedAt: iso(60 * 60)
  },
  {
    id: "p_lobon",
    sku: "SP-SLT-1",
    names: {
      bn: "লবণ",
      en: "Salt",
      aliases: ["lobon", "salt", "noon"]
    },
    category: "মসলা ও কাঁচামাল",
    unit: "kg",
    emoji: "🧂",
    sellingPrice: bdt(38),
    reorderLevel: 8,
    createdAt: iso(60 * 24 * 90),
    updatedAt: iso(60 * 60 * 24)
  },
  {
    id: "p_atta",
    sku: "FL-WHT-2",
    names: {
      bn: "আটা",
      en: "Wheat Flour",
      aliases: ["atta", "ata", "flour"]
    },
    category: "চাল ও ডাল",
    unit: "kg",
    emoji: "🌾",
    sellingPrice: bdt(58),
    reorderLevel: 12,
    createdAt: iso(60 * 24 * 60),
    updatedAt: iso(60 * 60 * 4)
  },
  {
    id: "p_dim",
    sku: "EG-CHK-D",
    names: {
      bn: "মুরগির ডিম",
      en: "Chicken Egg",
      aliases: ["dim", "egg", "anda"]
    },
    category: "ডিম ও দুগ্ধ",
    unit: "dozen",
    emoji: "🥚",
    sellingPrice: bdt(135),
    reorderLevel: 5,
    createdAt: iso(60 * 24 * 5),
    updatedAt: iso(60 * 15)
  },
  {
    id: "p_dudh",
    sku: "MK-LIQ-1",
    names: {
      bn: "তরল দুধ",
      en: "Liquid Milk",
      aliases: ["dudh", "milk", "doodh"]
    },
    category: "ডিম ও দুগ্ধ",
    unit: "L",
    emoji: "🥛",
    sellingPrice: bdt(95),
    reorderLevel: 8,
    createdAt: iso(60 * 24 * 5),
    updatedAt: iso(60 * 45)
  },
  {
    id: "p_holud",
    sku: "SP-TRM-G",
    names: {
      bn: "হলুদ গুঁড়া",
      en: "Turmeric Powder",
      aliases: ["holud", "halud", "turmeric"]
    },
    category: "মসলা ও কাঁচামাল",
    unit: "g",
    emoji: "🟡",
    sellingPrice: bdt(45),
    reorderLevel: 6,
    createdAt: iso(60 * 24 * 30),
    updatedAt: iso(60 * 60 * 12)
  },
  {
    id: "p_chai",
    sku: "TE-BLK-1",
    names: {
      bn: "চা পাতা",
      en: "Tea Leaves",
      aliases: ["cha", "chai", "tea"]
    },
    category: "পানীয়",
    unit: "g",
    emoji: "🍵",
    sellingPrice: bdt(420),
    reorderLevel: 4,
    createdAt: iso(60 * 24 * 15),
    updatedAt: iso(60 * 60 * 8)
  },
  {
    id: "p_sabun",
    sku: "HC-SOAP-1",
    names: {
      bn: "গোসলের সাবান",
      en: "Bath Soap",
      aliases: ["sabun", "soap", "shabun"]
    },
    category: "প্রসাধনী",
    unit: "piece",
    emoji: "🧼",
    sellingPrice: bdt(55),
    reorderLevel: 10,
    createdAt: iso(60 * 24 * 20),
    updatedAt: iso(60 * 60 * 30)
  }
];

// =========================================================
// Seed movements: build realistic stock levels + recent
// activity for the dashboard "today" section.
// =========================================================
const mk = (
  id: string,
  productId: string,
  delta: number,
  reason: StockMovement["reason"],
  minutesAgo: number,
  actor: string,
  note?: string
): StockMovement => ({
  id,
  productId,
  delta,
  reason,
  note,
  actor,
  occurredAt: iso(minutesAgo)
});

export const seedMovements: StockMovement[] = [
  // miniket rice: opening stock + a few sales today
  mk("m1", "p_chal_miniket", 60, "purchase", 60 * 24 * 3, "Manager"),
  mk("m2", "p_chal_miniket", -5, "sale", 240, "Asha"),
  mk("m3", "p_chal_miniket", -8, "sale", 90, "Rahim"),
  mk("m4", "p_chal_miniket", -3, "sale", 25, "Asha"),

  // najirshail
  mk("m5", "p_chal_najirshail", 40, "purchase", 60 * 24 * 4, "Manager"),
  mk("m6", "p_chal_najirshail", -12, "sale", 60 * 5, "Rahim"),
  mk("m7", "p_chal_najirshail", -6, "sale", 60 * 2, "Asha"),

  // mosur dal: low stock now
  mk("m8", "p_dal_mosur", 30, "purchase", 60 * 24 * 6, "Manager"),
  mk("m9", "p_dal_mosur", -22, "sale", 60 * 18, "Asha"),
  mk("m10", "p_dal_mosur", -2, "wastage", 60 * 4, "Manager", "spilled bag"),

  // soyabean oil
  mk("m11", "p_tel_soyabean", 24, "purchase", 60 * 24 * 5, "Manager"),
  mk("m12", "p_tel_soyabean", -4, "sale", 60 * 10, "Rahim"),
  mk("m13", "p_tel_soyabean", -2, "sale", 30, "Asha"),

  // sugar
  mk("m14", "p_chini", 25, "purchase", 60 * 24 * 7, "Manager"),
  mk("m15", "p_chini", -16, "sale", 60 * 30, "Asha"),

  // green chili: VERY low
  mk("m16", "p_morich_kacha", 8, "purchase", 60 * 24, "Manager"),
  mk("m17", "p_morich_kacha", -6.5, "sale", 60 * 6, "Rahim"),

  // onion
  mk("m18", "p_piaj", 50, "purchase", 60 * 24 * 4, "Manager"),
  mk("m19", "p_piaj", -22, "sale", 60 * 12, "Asha"),
  mk("m20", "p_piaj", -3, "sale", 60, "Rahim"),

  // potato
  mk("m21", "p_aloo", 80, "purchase", 60 * 24 * 5, "Manager"),
  mk("m22", "p_aloo", -25, "sale", 60 * 8, "Asha"),
  mk("m23", "p_aloo", -5, "wastage", 60 * 24, "Manager", "rotten"),

  // salt
  mk("m24", "p_lobon", 30, "purchase", 60 * 24 * 30, "Manager"),
  mk("m25", "p_lobon", -10, "sale", 60 * 24 * 5, "Asha"),

  // atta
  mk("m26", "p_atta", 40, "purchase", 60 * 24 * 4, "Manager"),
  mk("m27", "p_atta", -18, "sale", 60 * 24, "Rahim"),
  mk("m28", "p_atta", -3, "sale", 120, "Asha"),

  // egg: dozens
  mk("m29", "p_dim", 30, "purchase", 60 * 24, "Manager"),
  mk("m30", "p_dim", -8, "sale", 60 * 6, "Asha"),
  mk("m31", "p_dim", -2, "sale", 15, "Rahim"),

  // milk
  mk("m32", "p_dudh", 24, "purchase", 60 * 12, "Manager"),
  mk("m33", "p_dudh", -10, "sale", 60 * 4, "Asha"),

  // turmeric: in grams (big numbers)
  mk("m34", "p_holud", 5000, "purchase", 60 * 24 * 10, "Manager"),
  mk("m35", "p_holud", -1800, "sale", 60 * 24 * 3, "Asha"),

  // tea
  mk("m36", "p_chai", 2000, "purchase", 60 * 24 * 8, "Manager"),
  mk("m37", "p_chai", -650, "sale", 60 * 24 * 2, "Rahim"),

  // soap
  mk("m38", "p_sabun", 60, "purchase", 60 * 24 * 6, "Manager"),
  mk("m39", "p_sabun", -28, "sale", 60 * 24, "Asha"),
  mk("m40", "p_sabun", -3, "sale", 45, "Rahim")
];

// =========================================================
// Devices (demo): manager phone + 2 cashier browsers
// =========================================================
export const seedDevices: DeviceInfo[] = [
  {
    id: "d_manager",
    name: "Manager's Phone",
    role: "host",
    user: "Manager",
    lastSeenAt: iso(0),
    online: true
  },
  {
    id: "d_cashier1",
    name: "Counter 1 (Tablet)",
    role: "client",
    user: "Asha",
    lastSeenAt: iso(2),
    online: true
  },
  {
    id: "d_cashier2",
    name: "Counter 2 (Phone)",
    role: "client",
    user: "Rahim",
    lastSeenAt: iso(8),
    online: true
  }
];

export const categories = [
  "চাল ও ডাল",
  "তেল ও ঘি",
  "মসলা ও কাঁচামাল",
  "শাকসবজি",
  "ডিম ও দুগ্ধ",
  "পানীয়",
  "প্রসাধনী"
] as const;
