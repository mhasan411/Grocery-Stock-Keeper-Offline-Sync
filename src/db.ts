import Dexie, { type Table } from "dexie";
import { ulid } from "ulid";
import type { Product, Purchase, StockCount, StockAdjustment, AppSettings, StockLevel, AppUser } from "./types";

// =========================================================
// Database schema (Dexie = IndexedDB wrapper)
// =========================================================
class GroceryDB extends Dexie {
  products!: Table<Product, string>;
  purchases!: Table<Purchase, string>;
  stockcounts!: Table<StockCount, string>;
  adjustments!: Table<StockAdjustment, string>;
  settings!: Table<AppSettings, string>;
  users!: Table<AppUser, string>;

  constructor() {
    super("grocery-stock-keeper");
    this.version(1).stores({
      products: "_id, category, manufacturer, updatedAt",
      purchases: "_id, productId, date, createdAt",
      stockcounts: "_id, productId, period, countedAt",
      adjustments: "_id, productId, createdAt",
      settings: "_id",
    });
    this.version(2).stores({
      products: "_id, category, manufacturer, updatedAt",
      purchases: "_id, productId, date, createdAt",
      stockcounts: "_id, productId, period, countedAt",
      adjustments: "_id, productId, createdAt",
      settings: "_id",
      users: "_id, role, active",
    });
  }
}

const db = new GroceryDB();

// =========================================================
// Helpers
// =========================================================
export function generateId(prefix: string): string {
  return `${prefix}_${ulid()}`;
}

// =========================================================
// Products
// =========================================================
export async function getAllProducts(): Promise<Product[]> {
  return db.products.toArray();
}

export async function getProduct(id: string): Promise<Product | null> {
  return (await db.products.get(id)) ?? null;
}

export async function saveProduct(
  product: Omit<Product, "_id" | "type" | "createdAt" | "updatedAt" | "searchText"> & { _id?: string }
): Promise<Product> {
  const now = new Date().toISOString();
  const existing = product._id ? await getProduct(product._id) : null;
  const doc: Product = {
    ...product,
    _id: product._id || generateId("product"),
    type: "product",
    createdAt: existing?.createdAt || now,
    updatedAt: now,
    searchText: [product.nameBn, product.nameEn, ...product.aliases, product.sku, product.category, product.manufacturer]
      .join(" ")
      .toLowerCase(),
  };
  await db.products.put(doc);
  return doc;
}

export async function deleteProduct(id: string): Promise<void> {
  await db.products.delete(id);
}

// =========================================================
// Purchases
// =========================================================
export async function getAllPurchases(): Promise<Purchase[]> {
  return db.purchases.orderBy("createdAt").reverse().toArray();
}

export async function getPurchasesForProduct(productId: string): Promise<Purchase[]> {
  return db.purchases.where("productId").equals(productId).reverse().sortBy("createdAt");
}

export async function getPurchasesByMonth(month: string): Promise<Purchase[]> {
  const all = await getAllPurchases();
  return all.filter((p) => p.date.startsWith(month));
}

export async function savePurchase(
  input: Omit<Purchase, "_id" | "type" | "createdAt" | "totalCost">
): Promise<Purchase> {
  const doc: Purchase = {
    ...input,
    _id: generateId("purchase"),
    type: "purchase",
    totalCost: input.qty * input.unitCost,
    createdAt: new Date().toISOString(),
  };
  await db.purchases.put(doc);
  return doc;
}

// =========================================================
// Stock Counts
// =========================================================
export async function getAllStockCounts(): Promise<StockCount[]> {
  return db.stockcounts.orderBy("countedAt").reverse().toArray();
}

export async function getStockCountsForPeriod(period: string): Promise<StockCount[]> {
  return db.stockcounts.where("period").equals(period).toArray();
}

export async function getLatestCountForProduct(productId: string): Promise<StockCount | null> {
  const counts = await db.stockcounts
    .where("productId")
    .equals(productId)
    .reverse()
    .sortBy("countedAt");
  return counts[0] ?? null;
}

export async function saveStockCount(input: Omit<StockCount, "_id" | "type">): Promise<StockCount> {
  const doc: StockCount = {
    ...input,
    _id: generateId("stockcount"),
    type: "stockcount",
  };
  await db.stockcounts.put(doc);
  return doc;
}

// =========================================================
// Adjustments
// =========================================================
export async function getAllAdjustments(): Promise<StockAdjustment[]> {
  return db.adjustments.toArray();
}

export async function saveAdjustment(
  input: Omit<StockAdjustment, "_id" | "type" | "createdAt">
): Promise<StockAdjustment> {
  const doc: StockAdjustment = {
    ...input,
    _id: generateId("adjustment"),
    type: "adjustment",
    createdAt: new Date().toISOString(),
  };
  await db.adjustments.put(doc);
  return doc;
}

// =========================================================
// Settings
// =========================================================
export async function getSettings(): Promise<AppSettings> {
  const existing = await db.settings.get("settings");
  if (existing) return existing;
  const defaults: AppSettings = {
    _id: "settings",
    type: "settings",
    deviceName: "আমার ফোন",
    userName: "Manager",
    isHost: true,
    lang: "bn",
  };
  await db.settings.put(defaults);
  return defaults;
}

export async function saveSettings(settings: AppSettings): Promise<AppSettings> {
  await db.settings.put(settings);
  return settings;
}

// =========================================================
// Stock Level computation
// =========================================================
export async function computeStockLevel(productId: string): Promise<StockLevel> {
  const latestCount = await getLatestCountForProduct(productId);
  const lastCountQty = latestCount?.countedQty ?? 0;
  const lastCountDate = latestCount?.countedAt ?? "";

  const allPurchases = await getPurchasesForProduct(productId);
  const purchasesSince = lastCountDate
    ? allPurchases.filter((p) => p.createdAt > lastCountDate)
    : allPurchases;
  const purchasesSinceCount = purchasesSince.reduce((sum, p) => sum + p.qty, 0);

  const allAdj = await getAllAdjustments();
  const adjSince = lastCountDate
    ? allAdj.filter((a) => a.productId === productId && a.createdAt > lastCountDate)
    : allAdj.filter((a) => a.productId === productId);
  const adjTotal = adjSince.reduce((sum, a) => sum + a.delta, 0);

  const expectedQty = lastCountQty + purchasesSinceCount + adjTotal;

  return {
    productId,
    currentQty: expectedQty,
    lastCountQty,
    lastCountDate,
    purchasesSinceCount,
    expectedQty,
  };
}

export async function computeAllStockLevels(): Promise<Map<string, StockLevel>> {
  const products = await getAllProducts();
  const map = new Map<string, StockLevel>();
  for (const p of products) {
    map.set(p._id, await computeStockLevel(p._id));
  }
  return map;
}

export { db };

// =========================================================
// Users
// =========================================================
export async function getAllUsers(): Promise<AppUser[]> {
  return db.users.toArray();
}

export async function saveUser(input: Omit<AppUser, "_id" | "type" | "createdAt"> & { _id?: string }): Promise<AppUser> {
  const doc: AppUser = {
    ...input,
    _id: input._id || generateId("user"),
    type: "user",
    createdAt: new Date().toISOString(),
  };
  await db.users.put(doc);
  return doc;
}

export async function deleteUser(id: string): Promise<void> {
  await db.users.delete(id);
}
