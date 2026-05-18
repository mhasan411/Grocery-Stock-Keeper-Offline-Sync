// =========================================================
// Domain types for Grocery Stock Keeper
// =========================================================

export type ProductId = string;
export type PurchaseId = string;
export type StockCountId = string;
export type AdjustmentId = string;

export type Unit = "kg" | "g" | "L" | "mL" | "piece" | "pack" | "dozen" | "bag" | "bottle";

export interface Product {
  _id: string;
  _rev?: string;
  type: "product";
  nameBn: string;
  nameEn: string;
  aliases: string[];       // banglish, alternates for search
  sku: string;
  category: string;
  manufacturer: string;
  unit: Unit;
  costPrice: number;       // ক্রয় মূল্য
  wholesalePrice: number;  // পাইকারী মূল্য
  retailPrice: number;     // খুচরা মূল্য
  reorderLevel: number;
  createdAt: string;
  updatedAt: string;
  // computed search text (for Fuse.js)
  searchText?: string;
}

export interface Purchase {
  _id: string;
  _rev?: string;
  type: "purchase";
  productId: string;
  qty: number;
  unitCost: number;
  totalCost: number;
  supplier: string;
  date: string;           // ISO date string
  createdBy: string;
  createdAt: string;
}

export interface StockCount {
  _id: string;
  _rev?: string;
  type: "stockcount";
  period: string;         // e.g. "2026-05"
  productId: string;
  countedQty: number;
  expectedQty?: number;   // computed: lastCount + purchases since
  countedBy: string;
  countedAt: string;
  note?: string;
}

export interface StockAdjustment {
  _id: string;
  _rev?: string;
  type: "adjustment";
  productId: string;
  delta: number;          // negative = loss
  reason: "wastage" | "expired" | "damaged" | "correction" | "other";
  note?: string;
  createdBy: string;
  createdAt: string;
}

// Computed view
export interface StockLevel {
  productId: string;
  currentQty: number;
  lastCountQty: number;
  lastCountDate: string;
  purchasesSinceCount: number;
  expectedQty: number;    // lastCountQty + purchasesSinceCount
}

// Settings
export interface AppSettings {
  _id: "settings";
  _rev?: string;
  type: "settings";
  deviceName: string;
  userName: string;
  isHost: boolean;
  lang: "bn" | "en";
  hostAddress?: string;   // for client mode
}

// For category/manufacturer lists
export const defaultCategories = [
  "চাল ও ডাল",
  "তেল ও ঘি",
  "মসলা ও কাঁচামাল",
  "শাকসবজি",
  "ডিম ও দুগ্ধ",
  "পানীয়",
  "প্রসাধনী",
  "স্ন্যাকস ও বিস্কুট",
  "পরিষ্কার সামগ্রী",
  "অন্যান্য",
] as const;

export const defaultUnits: { value: Unit; label: string }[] = [
  { value: "kg", label: "কেজি" },
  { value: "g", label: "গ্রাম" },
  { value: "L", label: "লিটার" },
  { value: "mL", label: "মিলি" },
  { value: "piece", label: "পিস" },
  { value: "pack", label: "প্যাকেট" },
  { value: "dozen", label: "ডজন" },
  { value: "bag", label: "বস্তা" },
  { value: "bottle", label: "বোতল" },
];

export function unitLabel(u: Unit): string {
  return defaultUnits.find(x => x.value === u)?.label ?? u;
}

export interface AppUser {
  _id: string;
  type: "user";
  name: string;
  role: "manager" | "cashier";
  pin?: string;
  permissions: {
    canAddProduct: boolean;
    canEditProduct: boolean;
    canDeleteProduct: boolean;
    canPurchase: boolean;
    canCount: boolean;
    canViewReports: boolean;
  };
  createdAt: string;
  active: boolean;
}
