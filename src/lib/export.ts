import { getAllProducts, getAllPurchases } from "@/db";
import { unitLabel } from "@/types";

export async function exportProductsCSV(): Promise<void> {
  const products = await getAllProducts();
  const header = "নাম (বাংলা),Name (English),SKU,ক্যাটাগরি,কোম্পানি,ইউনিট,ক্রয় মূল্য,পাইকারী,খুচরা,রিঅর্ডার লেভেল\n";
  const rows = products.map(p => 
    `"${p.nameBn}","${p.nameEn}","${p.sku}","${p.category}","${p.manufacturer}","${unitLabel(p.unit)}",${p.costPrice},${p.wholesalePrice},${p.retailPrice},${p.reorderLevel}`
  ).join("\n");
  downloadFile(header + rows, "products.csv", "text/csv;charset=utf-8;");
}

export async function exportPurchasesCSV(): Promise<void> {
  const purchases = await getAllPurchases();
  const products = await getAllProducts();
  const header = "তারিখ,পণ্য,পরিমাণ,একক মূল্য,মোট,সাপ্লায়ার,এন্ট্রি করেছেন\n";
  const rows = purchases.map(p => {
    const prod = products.find(pr => pr._id === p.productId);
    return `"${p.date}","${prod?.nameBn ?? ''}",${p.qty},${p.unitCost},${p.totalCost},"${p.supplier}","${p.createdBy}"`;
  }).join("\n");
  downloadFile(header + rows, "purchases.csv", "text/csv;charset=utf-8;");
}

function downloadFile(content: string, filename: string, type: string) {
  const BOM = "\uFEFF"; // UTF-8 BOM for Excel compatibility
  const blob = new Blob([BOM + content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
