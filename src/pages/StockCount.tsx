import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getAllProducts, computeAllStockLevels, saveStockCount } from "@/db";
import type { Product, StockLevel } from "@/types";
import { unitLabel } from "@/types";

interface CountEntry {
  productId: string;
  expectedQty: number;
  countedQty: string;
  saved: boolean;
}

export function StockCount() {
  const navigate = useNavigate();
  const [products, setProducts] = useState<Product[]>([]);
  const [stockLevels, setStockLevels] = useState<Map<string, StockLevel>>(new Map());
  const [counts, setCounts] = useState<CountEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const currentPeriod = new Date().toISOString().slice(0, 7);
  const monthName = new Date().toLocaleDateString("bn-BD", { year: "numeric", month: "long" });

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const [prods, levels] = await Promise.all([getAllProducts(), computeAllStockLevels()]);
      setProducts(prods);
      setStockLevels(levels);
      setCounts(
        prods.map((p) => ({
          productId: p._id,
          expectedQty: levels.get(p._id)?.currentQty ?? 0,
          countedQty: "",
          saved: false,
        }))
      );
    } catch (e) {
      console.error("StockCount load error:", e);
    } finally {
      setLoading(false);
    }
  }

  function updateCount(productId: string, value: string) {
    setCounts((prev) =>
      prev.map((c) => (c.productId === productId ? { ...c, countedQty: value } : c))
    );
  }

  const countedCount = counts.filter((c) => c.countedQty !== "").length;
  const totalCount = counts.length;
  const progressPercent = totalCount > 0 ? (countedCount / totalCount) * 100 : 0;

  async function handleSaveAll() {
    setSaving(true);
    try {
      const entries = counts.filter((c) => c.countedQty !== "");
      for (const entry of entries) {
        await saveStockCount({
          period: currentPeriod,
          productId: entry.productId,
          countedQty: Number(entry.countedQty),
          expectedQty: entry.expectedQty,
          countedBy: "Manager",
          countedAt: new Date().toISOString(),
          note: Number(entry.countedQty) !== entry.expectedQty ? "অমিল পাওয়া গেছে" : undefined,
        });
      }
      // Mark as saved
      setCounts((prev) =>
        prev.map((c) => (c.countedQty !== "" ? { ...c, saved: true } : c))
      );
    } catch (e) {
      console.error("Save stock counts error:", e);
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-400">লোড হচ্ছে...</p>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="bg-white px-4 pt-6 pb-4 border-b border-gray-100">
        <div className="flex items-center gap-3 mb-3">
          <button onClick={() => navigate(-1)} className="text-gray-600">
            <i className="fa-solid fa-arrow-left text-lg"></i>
          </button>
          <div>
            <h1 className="text-lg font-semibold text-gray-800">মাসিক স্টক গণনা</h1>
            <p className="text-xs text-gray-500">{monthName}</p>
          </div>
        </div>

        {/* Progress */}
        <div className="mt-3">
          <div className="flex justify-between text-xs text-gray-500 mb-1.5">
            <span>অগ্রগতি</span>
            <span>{countedCount}/{totalCount} পণ্য গণনা করা হয়েছে</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2.5">
            <div
              className="bg-brand h-2.5 rounded-full transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* Product Count List */}
      <div className="px-4 py-4 space-y-2">
        {products.length === 0 ? (
          <div className="text-center py-12">
            <i className="fa-solid fa-clipboard-check text-4xl text-gray-300 mb-3"></i>
            <p className="text-sm text-gray-400">গণনার জন্য কোনো পণ্য নেই</p>
            <button onClick={() => navigate("/products/new")} className="mt-2 text-sm text-brand font-medium">
              প্রথমে পণ্য যোগ করুন
            </button>
          </div>
        ) : (
          counts.map((entry) => {
            const product = products.find((p) => p._id === entry.productId);
            if (!product) return null;

            const counted = entry.countedQty !== "";
            const matches = counted && Number(entry.countedQty) === entry.expectedQty;
            const mismatch = counted && Number(entry.countedQty) !== entry.expectedQty;

            return (
              <div
                key={entry.productId}
                className={`bg-white rounded-xl p-4 border shadow-sm ${
                  entry.saved
                    ? "border-green-200 bg-green-50/50"
                    : mismatch
                    ? "border-red-200"
                    : matches
                    ? "border-green-200"
                    : "border-gray-100"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1 min-w-0 mr-3">
                    <p className="text-sm font-medium text-gray-800 truncate">{product.nameBn}</p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      প্রত্যাশিত: {entry.expectedQty} {unitLabel(product.unit)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      value={entry.countedQty}
                      onChange={(e) => updateCount(entry.productId, e.target.value)}
                      placeholder="—"
                      disabled={entry.saved}
                      className={`w-20 text-center py-2 rounded-lg border text-sm font-medium ${
                        entry.saved
                          ? "bg-green-50 border-green-200 text-green-700"
                          : mismatch
                          ? "border-red-300 bg-red-50 text-red-700"
                          : matches
                          ? "border-green-300 bg-green-50 text-green-700"
                          : "border-gray-200 bg-gray-50 text-gray-700"
                      }`}
                    />
                    {matches && <i className="fa-solid fa-check-circle text-green-500"></i>}
                    {mismatch && <i className="fa-solid fa-exclamation-circle text-red-500"></i>}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Discrepancy Section */}
      {counts.some((c) => c.countedQty !== "" && Number(c.countedQty) !== c.expectedQty) && (
        <div className="px-4 mb-4">
          <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <i className="fa-solid fa-triangle-exclamation text-yellow-600"></i>
              <h3 className="text-sm font-semibold text-yellow-700">অমিল পাওয়া গেছে</h3>
            </div>
            <div className="space-y-1">
              {counts
                .filter((c) => c.countedQty !== "" && Number(c.countedQty) !== c.expectedQty)
                .map((c) => {
                  const prod = products.find((p) => p._id === c.productId);
                  const diff = Number(c.countedQty) - c.expectedQty;
                  return (
                    <div key={c.productId} className="flex justify-between text-sm">
                      <span className="text-gray-700">{prod?.nameBn}</span>
                      <span className={diff > 0 ? "text-green-600" : "text-red-600"}>
                        {diff > 0 ? "+" : ""}{diff} {prod ? unitLabel(prod.unit) : ""}
                      </span>
                    </div>
                  );
                })}
            </div>
          </div>
        </div>
      )}

      {/* Save All Button */}
      {countedCount > 0 && (
        <div className="px-4 pb-6">
          <button
            onClick={handleSaveAll}
            disabled={saving}
            className="w-full bg-brand text-white py-3 rounded-xl font-medium text-sm disabled:opacity-50 active:opacity-90 transition-opacity"
          >
            {saving ? "সংরক্ষণ হচ্ছে..." : `সব সংরক্ষণ করুন (${countedCount}টি)`}
          </button>
        </div>
      )}
    </div>
  );
}
