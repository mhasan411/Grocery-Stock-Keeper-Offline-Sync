import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getProduct, computeStockLevel, getPurchasesForProduct, deleteProduct, saveAdjustment } from "@/db";
import type { Product, StockLevel, Purchase } from "@/types";
import { unitLabel } from "@/types";

export function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const [stockLevel, setStockLevel] = useState<StockLevel | null>(null);
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [loading, setLoading] = useState(true);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showAdjustment, setShowAdjustment] = useState(false);
  const [adjReason, setAdjReason] = useState<"wastage" | "expired" | "damaged" | "correction" | "other">("wastage");
  const [adjQty, setAdjQty] = useState<number>(0);
  const [adjNote, setAdjNote] = useState("");

  useEffect(() => {
    if (id) loadData(id);
  }, [id]);

  async function loadData(productId: string) {
    try {
      const [prod, level, purchList] = await Promise.all([
        getProduct(productId),
        computeStockLevel(productId),
        getPurchasesForProduct(productId),
      ]);
      setProduct(prod);
      setStockLevel(level);
      setPurchases(purchList);
    } catch (e) {
      console.error("ProductDetail load error:", e);
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete() {
    if (!id) return;
    try {
      await deleteProduct(id);
      navigate("/products", { replace: true });
    } catch (e) {
      console.error("Delete error:", e);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-400">লোড হচ্ছে...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="flex flex-col items-center justify-center h-64">
        <i className="fa-solid fa-box-open text-4xl text-gray-300 mb-3"></i>
        <p className="text-gray-500">পণ্য পাওয়া যায়নি</p>
        <button onClick={() => navigate("/products")} className="mt-3 text-brand text-sm font-medium">
          পণ্য তালিকায় ফিরুন
        </button>
      </div>
    );
  }

  const wholesaleMargin = product.costPrice > 0
    ? (((product.wholesalePrice - product.costPrice) / product.costPrice) * 100).toFixed(1)
    : "0";
  const retailMargin = product.costPrice > 0
    ? (((product.retailPrice - product.costPrice) / product.costPrice) * 100).toFixed(1)
    : "0";

  return (
    <div>
      {/* Teal Header */}
      <div className="bg-brand rounded-b-3xl px-5 pt-6 pb-8 text-white">
        <div className="flex items-center justify-between mb-4">
          <button onClick={() => navigate(-1)} className="w-8 h-8 flex items-center justify-center">
            <i className="fa-solid fa-arrow-left"></i>
          </button>
          <button onClick={() => navigate(`/products/${id}/edit`)} className="text-sm bg-white/20 px-3 py-1.5 rounded-lg">
            <i className="fa-solid fa-pen mr-1"></i>সম্পাদনা
          </button>
        </div>
        <h1 className="text-xl font-bold">{product.nameBn}</h1>
        <p className="text-teal-200 text-sm mt-1">{product.nameEn} • SKU: {product.sku}</p>
      </div>

      <div className="px-4 -mt-4 space-y-4">
        {/* Price Grid */}
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="grid grid-cols-3 gap-3">
            <div className="text-center">
              <p className="text-xs text-gray-500">ক্রয় মূল্য</p>
              <p className="text-lg font-semibold text-gray-800">৳{product.costPrice}</p>
            </div>
            <div className="text-center border-x border-gray-100">
              <p className="text-xs text-gray-500">পাইকারী</p>
              <p className="text-lg font-semibold text-gray-800">৳{product.wholesalePrice}</p>
            </div>
            <div className="text-center">
              <p className="text-xs text-gray-500">খুচরা</p>
              <p className="text-lg font-semibold text-gray-800">৳{product.retailPrice}</p>
            </div>
          </div>
        </div>

        {/* Margin Card */}
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <h3 className="text-sm font-semibold text-gray-700 mb-2">মার্জিন</h3>
          <div className="flex gap-4">
            <div className="flex-1 bg-green-50 rounded-lg p-3 text-center">
              <p className="text-xs text-green-600">পাইকারী মার্জিন</p>
              <p className="text-lg font-bold text-green-700">{wholesaleMargin}%</p>
            </div>
            <div className="flex-1 bg-blue-50 rounded-lg p-3 text-center">
              <p className="text-xs text-blue-600">খুচরা মার্জিন</p>
              <p className="text-lg font-bold text-blue-700">{retailMargin}%</p>
            </div>
          </div>
        </div>

        {/* Stock Info */}
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <h3 className="text-sm font-semibold text-gray-700 mb-3">স্টক তথ্য</h3>
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-xs text-gray-500">বর্তমান স্টক</p>
              <p className={`text-3xl font-bold ${
                (stockLevel?.currentQty ?? 0) < product.reorderLevel ? "text-red-600" : "text-gray-800"
              }`}>
                {stockLevel?.currentQty ?? 0}
                <span className="text-sm text-gray-500 ml-1">{unitLabel(product.unit)}</span>
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-400">রিঅর্ডার লেভেল: {product.reorderLevel}</p>
              {stockLevel?.lastCountDate && (
                <p className="text-xs text-gray-400 mt-0.5">
                  শেষ গণনা: {stockLevel.lastCountDate.slice(0, 10)}
                </p>
              )}
            </div>
          </div>
          {stockLevel && (
            <p className="text-xs text-gray-500">
              গণনার পর ক্রয়: {stockLevel.purchasesSinceCount} {unitLabel(product.unit)}
            </p>
          )}
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => navigate("/stock-count")}
            className="bg-brand text-white py-3 rounded-xl text-sm font-medium flex items-center justify-center gap-2 active:opacity-90"
          >
            <i className="fa-solid fa-clipboard-check"></i>
            স্টক আপডেট
          </button>
          <button
            onClick={() => navigate("/purchase")}
            className="bg-orange-500 text-white py-3 rounded-xl text-sm font-medium flex items-center justify-center gap-2 active:opacity-90"
          >
            <i className="fa-solid fa-truck"></i>
            ক্রয় যোগ
          </button>
        </div>

        {/* Stock Adjustment */}
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-gray-700">স্টক সমন্বয়</h3>
            <button
              onClick={() => setShowAdjustment(!showAdjustment)}
              className="text-xs bg-brand/10 text-brand px-3 py-1.5 rounded-lg font-medium"
            >
              {showAdjustment ? "বাতিল" : "সমন্বয় করুন"}
            </button>
          </div>
          {showAdjustment && (
            <div className="space-y-3">
              <div>
                <label className="text-xs text-gray-500 mb-1 block">কারণ</label>
                <select
                  value={adjReason}
                  onChange={(e) => setAdjReason(e.target.value as typeof adjReason)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-gray-700 bg-white"
                >
                  <option value="wastage">অপচয়</option>
                  <option value="expired">মেয়াদ উত্তীর্ণ</option>
                  <option value="damaged">নষ্ট/ভাঙ্গা</option>
                  <option value="correction">সংশোধন</option>
                  <option value="other">অন্যান্য</option>
                </select>
              </div>
              <div>
                <label className="text-xs text-gray-500 mb-1 block">পরিমাণ (ঋণাত্মক = কমানো)</label>
                <input
                  type="number"
                  value={adjQty}
                  onChange={(e) => setAdjQty(Number(e.target.value))}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-gray-700"
                  placeholder="যেমন: -5"
                />
              </div>
              <div>
                <label className="text-xs text-gray-500 mb-1 block">নোট</label>
                <input
                  type="text"
                  value={adjNote}
                  onChange={(e) => setAdjNote(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-gray-700"
                  placeholder="ঐচ্ছিক নোট..."
                />
              </div>
              <button
                onClick={async () => {
                  if (!id || adjQty === 0) return;
                  try {
                    await saveAdjustment({
                      productId: id,
                      delta: adjQty,
                      reason: adjReason,
                      note: adjNote || undefined,
                      createdBy: "Manager",
                    });
                    setShowAdjustment(false);
                    setAdjQty(0);
                    setAdjNote("");
                    await loadData(id);
                  } catch (e) {
                    console.error("Adjustment error:", e);
                  }
                }}
                className="w-full bg-brand text-white py-2.5 rounded-lg text-sm font-medium active:opacity-90"
              >
                সমন্বয় সংরক্ষণ করুন
              </button>
            </div>
          )}
        </div>

        {/* Details */}
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <h3 className="text-sm font-semibold text-gray-700 mb-3">বিস্তারিত</h3>
          <div className="space-y-2.5">
            <DetailRow label="ক্যাটাগরি" value={product.category} />
            <DetailRow label="কোম্পানি" value={product.manufacturer} />
            <DetailRow label="ইউনিট" value={unitLabel(product.unit)} />
            <DetailRow label="বিকল্প নাম" value={product.aliases.join(", ") || "—"} />
            <DetailRow label="তৈরি" value={product.createdAt.slice(0, 10)} />
          </div>
        </div>

        {/* Purchase History */}
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <h3 className="text-sm font-semibold text-gray-700 mb-3">ক্রয়ের ইতিহাস</h3>
          {purchases.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-4">কোনো ক্রয় নেই</p>
          ) : (
            <div className="space-y-2">
              {purchases.slice(0, 10).map((p) => (
                <div key={p._id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                  <div>
                    <p className="text-sm text-gray-700">
                      {p.qty} {unitLabel(product.unit)} × ৳{p.unitCost}
                    </p>
                    <p className="text-xs text-gray-400">{p.date} • {p.supplier || "অজানা"}</p>
                  </div>
                  <p className="text-sm font-medium text-gray-800">৳{p.totalCost}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Delete Button */}
        <div className="pb-6">
          {!showDeleteConfirm ? (
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="w-full py-3 rounded-xl border border-red-200 text-red-500 text-sm font-medium"
            >
              <i className="fa-solid fa-trash mr-2"></i>পণ্য মুছুন
            </button>
          ) : (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4">
              <p className="text-sm text-red-700 mb-3">আপনি কি নিশ্চিত? এই পণ্যটি মুছে ফেলা হবে।</p>
              <div className="flex gap-3">
                <button
                  onClick={handleDelete}
                  className="flex-1 bg-red-500 text-white py-2 rounded-lg text-sm font-medium"
                >
                  হ্যাঁ, মুছুন
                </button>
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  className="flex-1 bg-white border border-gray-200 py-2 rounded-lg text-sm text-gray-600"
                >
                  বাতিল
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between text-sm">
      <span className="text-gray-500">{label}</span>
      <span className="text-gray-800 font-medium">{value}</span>
    </div>
  );
}
