import { getAllProducts, getAllPurchases, getAllStockCounts, getAllAdjustments, getSettings, db } from "@/db";

export async function createBackup(): Promise<void> {
  const data = {
    version: 1,
    exportedAt: new Date().toISOString(),
    products: await getAllProducts(),
    purchases: await getAllPurchases(),
    stockcounts: await getAllStockCounts(),
    adjustments: await getAllAdjustments(),
    settings: await getSettings(),
  };
  const json = JSON.stringify(data, null, 2);
  const blob = new Blob([json], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `stock-keeper-backup-${new Date().toISOString().slice(0,10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export async function restoreBackup(file: File): Promise<{ success: boolean; message: string }> {
  try {
    const text = await file.text();
    const data = JSON.parse(text);
    if (!data.version || !data.products) {
      return { success: false, message: "অবৈধ ব্যাকআপ ফাইল" };
    }
    // Clear existing data
    await db.products.clear();
    await db.purchases.clear();
    await db.stockcounts.clear();
    await db.adjustments.clear();
    // Restore
    if (data.products?.length) await db.products.bulkPut(data.products);
    if (data.purchases?.length) await db.purchases.bulkPut(data.purchases);
    if (data.stockcounts?.length) await db.stockcounts.bulkPut(data.stockcounts);
    if (data.adjustments?.length) await db.adjustments.bulkPut(data.adjustments);
    return { success: true, message: `রিস্টোর সফল! ${data.products.length} পণ্য পুনরুদ্ধার হয়েছে।` };
  } catch (e) {
    return { success: false, message: "ফাইল পড়তে সমস্যা হয়েছে" };
  }
}
