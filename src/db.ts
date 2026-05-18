import PouchDB from "pouchdb-browser";
import { ulid } from "ulid";
import type { Product, Purchase, StockCount, StockAdjustment, AppSettings, StockLevel } from "./types";

// Single local database
const db = new PouchDB("grocery-stock-keeper") as any;

// =========================================================
// Generic helpers
// =========================================================
export function generateId(prefix: string): string {
  return `${prefix}_${ulid()}`;
}

export async function getDoc<T>(id: string): Promise<T | null> {
  try {
    return await db.get(id) as T;
  } catch (e: any) {
    if (e.status === 404) return null;
    throw e;
  }
}

// =========================================================
// Products
// =========================================================
export async function getAllProducts(): Promise<Product[]> {
  const res = await db.allDocs({ include_docs: true, startkey: "product_", endkey: "product_\uffff" });
  return res.rows.map((r: any) => r.doc).filter(Boolean);
}

export async function getProduct(id: string): Promise<Product | null> {
  return getDoc<Product>(id);
}

export async function saveProduct(product: Omit<Product, "_id" | "type" | "createdAt" | "updatedAt" | "searchText"> & { _id?: string; _rev?: string }): Promise<Product> {
  const now = new Date().toISOString();
  const doc: Product = {
    ...product,
    _id: product._id || generateId("product"),
    type: "product",
    createdAt: product._id ? (await getProduct(product._id))?.createdAt || now : now,
    updatedAt: now,
    searchText: [product.nameBn, product.nameEn, ...product.aliases, product.sku, product.category, product.manufacturer].join(" ").toLowerCase(),
  };
  const res = await db.put(doc);
  return { ...doc, _rev: res.rev };
}

export async function deleteProduct(id: string): Promise<void> {
  const doc = await db.get(id);
  await db.remove(doc);
}

// =========================================================
// Purchases
// =========================================================
export async function getAllPurchases(): Promise<Purchase[]> {
  const res = await db.allDocs({ include_docs: true, startkey: "purchase_", endkey: "purchase_\uffff" });
  return res.rows.map((r: any) => r.doc).filter(Boolean).sort((a: any, b: any) => b.createdAt.localeCompare(a.createdAt));
}

export async function getPurchasesForProduct(productId: string): Promise<Purchase[]> {
  const all = await getAllPurchases();
  return all.filter(p => p.productId === productId);
}

export async function getPurchasesByMonth(month: string): Promise<Purchase[]> {
  const all = await getAllPurchases();
  return all.filter(p => p.date.startsWith(month));
}

export async function savePurchase(input: Omit<Purchase, "_id" | "type" | "createdAt" | "totalCost">): Promise<Purchase> {
  const doc: Purchase = {
    ...input,
    _id: generateId("purchase"),
    type: "purchase",
    totalCost: input.qty * input.unitCost,
    createdAt: new Date().toISOString(),
  };
  const res = await db.put(doc);
  return { ...doc, _rev: res.rev };
}

// =========================================================
// Stock Counts
// =========================================================
export async function getAllStockCounts(): Promise<StockCount[]> {
  const res = await db.allDocs({ include_docs: true, startkey: "stockcount_", endkey: "stockcount_\uffff" });
  return res.rows.map((r: any) => r.doc).filter(Boolean).sort((a: any, b: any) => b.countedAt.localeCompare(a.countedAt));
}

export async function getStockCountsForPeriod(period: string): Promise<StockCount[]> {
  const all = await getAllStockCounts();
  return all.filter(c => c.period === period);
}

export async function getLatestCountForProduct(productId: string): Promise<StockCount | null> {
  const all = await getAllStockCounts();
  const forProduct = all.filter(c => c.productId === productId);
  return forProduct[0] || null;
}

export async function saveStockCount(input: Omit<StockCount, "_id" | "type">): Promise<StockCount> {
  const doc: StockCount = {
    ...input,
    _id: generateId("stockcount"),
    type: "stockcount",
  };
  const res = await db.put(doc);
  return { ...doc, _rev: res.rev };
}

// =========================================================
// Adjustments
// =========================================================
export async function getAllAdjustments(): Promise<StockAdjustment[]> {
  const res = await db.allDocs({ include_docs: true, startkey: "adjustment_", endkey: "adjustment_\uffff" });
  return res.rows.map((r: any) => r.doc).filter(Boolean);
}

export async function saveAdjustment(input: Omit<StockAdjustment, "_id" | "type" | "createdAt">): Promise<StockAdjustment> {
  const doc: StockAdjustment = {
    ...input,
    _id: generateId("adjustment"),
    type: "adjustment",
    createdAt: new Date().toISOString(),
  };
  const res = await db.put(doc);
  return { ...doc, _rev: res.rev };
}

// =========================================================
// Settings
// =========================================================
export async function getSettings(): Promise<AppSettings> {
  const existing = await getDoc<AppSettings>("settings");
  if (existing) return existing;
  const defaults: AppSettings = {
    _id: "settings",
    type: "settings",
    deviceName: "আমার ফোন",
    userName: "Manager",
    isHost: true,
    lang: "bn",
  };
  await db.put(defaults);
  return defaults;
}

export async function saveSettings(settings: AppSettings): Promise<AppSettings> {
  const res = await db.put(settings);
  return { ...settings, _rev: res.rev };
}

// =========================================================
// Stock Level computation
// =========================================================
export async function computeStockLevel(productId: string): Promise<StockLevel> {
  const latestCount = await getLatestCountForProduct(productId);
  const lastCountQty = latestCount?.countedQty ?? 0;
  const lastCountDate = latestCount?.countedAt ?? "";

  // purchases since last count
  const allPurchases = await getPurchasesForProduct(productId);
  const purchasesSince = lastCountDate
    ? allPurchases.filter(p => p.createdAt > lastCountDate)
    : allPurchases;
  const purchasesSinceCount = purchasesSince.reduce((sum, p) => sum + p.qty, 0);

  // adjustments since last count
  const allAdj = await getAllAdjustments();
  const adjSince = lastCountDate
    ? allAdj.filter(a => a.productId === productId && a.createdAt > lastCountDate)
    : allAdj.filter(a => a.productId === productId);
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

// =========================================================
// DB export for debugging
// =========================================================
export { db };
