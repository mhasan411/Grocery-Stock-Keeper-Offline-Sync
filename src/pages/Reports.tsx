import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { getAllProducts, getPurchasesByMonth, computeAllStockLevels, getAllAdjustments } from "@/db";
import type { Product, Purchase, StockLevel, StockAdjustment } from "@/types";

type Period = "daily" | "weekly" | "monthly" | "yearly";

export function Reports() {
  const navigate = useNavigate();
  const [products, setProducts] = useState<Product[]>([]);
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [stockLevels, setStockLevels] = useState<Map<string, StockLevel>>(new Map());
  const [adjustments, setAdjustments] = useState<StockAdjustment[]>([]);
  const [loading, setLoading] = useState(true);
  const [activePeriod, setActivePeriod] = useState<Period>("monthly");

  const now = new Date();
  const [monthOffset, setMonthOffset] = useState(0);

  const selectedMonth = useMemo(() => {
    const d = new Date(now.getFullYear(), now.getMonth() + monthOffset, 1);
    return d.toISOString().slice(0, 7);
  }, [monthOffset]);

  const selectedMonthLabel = useMemo(() => {
    const d = new Date(now.getFullYear(), now.getMonth() + monthOffset, 1);
    return d.toLocaleDateString("bn-BD", { year: "numeric", month: "long" });
  }, [monthOffset]);

  useEffect(() => {
    loadData();
  }, [selectedMonth]);

  async function loadData() {
    setLoading(true);
    try {
      const [prods, monthPurch, levels, adjs] = await Promise.all([
        getAllProducts(),
        getPurchasesByMonth(selectedMonth),
        computeAllStockLevels(),
        getAllAdjustments(),
      ]);
      setProducts(prods);
      setPurchases(monthPurch);
      setStockLevels(levels);
      setAdjustments(adjs);
    } catch (e) {
      console.error("Reports load error:", e);
    } finally {
      setLoading(false);
    }
  }

  // Computations
  const totalPurchases = purchases.reduce((sum, p) => sum + p.totalCost, 0);

  const closingStockValue = products.reduce((sum, p) => {
    const level = stockLevels.get(p._id);
    return sum + (level?.currentQty ?? 0) * p.costPrice;
  }, 0);

  const closingStockRetail = products.reduce((sum, p) => {
    const level = stockLevels.get(p._id);
    return sum + (level?.currentQty ?? 0) * p.retailPrice;
  }, 0);

  const estimatedProfit = products.reduce((sum, p) => {
    const level = stockLevels.get(p._id);
    const qty = level?.currentQty ?? 0;
    return sum + qty * (p.retailPrice - p.costPrice);
  }, 0);

  // Category breakdown
  const categoryBreakdown = useMemo(() => {
    const map: Record<string, { purchases: number; profit: number }> = {};
    purchases.forEach((purch) => {
      const prod = products.find((p) => p._id === purch.productId);
      if (!prod) return;
      if (!map[prod.category]) map[prod.category] = { purchases: 0, profit: 0 };
      map[prod.category].purchases += purch.totalCost;
      map[prod.category].profit += purch.qty * (prod.retailPrice - prod.costPrice);
    });
    return Object.entries(map).sort((a, b) => b[1].purchases - a[1].purchases);
  }, [purchases, products]);

  // Monthly adjustments
  const monthAdjustments = adjustments.filter((a) => a.createdAt.startsWith(selectedMonth));
  const hasWastage = monthAdjustments.some((a) => a.reason === "wastage" || a.reason === "expired" || a.reason === "damaged");

  const periodTabs: { key: Period; label: string }[] = [
    { key: "daily", label: "দৈনিক" },
    { key: "weekly", label: "সাপ্তাহিক" },
    { key: "monthly", label: "মাসিক" },
    { key: "yearly", label: "বার্ষিক" },
  ];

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
        <div className="flex items-center gap-3 mb-4">
          <button onClick={() => navigate(-1)} className="text-gray-600">
            <i className="fa-solid fa-arrow-left text-lg"></i>
          </button>
          <h1 className="text-lg font-semibold text-gray-800">রিপোর্ট</h1>
        </div>

        {/* Period Tabs */}
        <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
          {periodTabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActivePeriod(tab.key)}
              className={`flex-1 py-2 text-xs font-medium rounded-md transition-colors ${
                activePeriod === tab.key ? "bg-white text-brand shadow-sm" : "text-gray-500"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Month Selector */}
      <div className="px-4 pt-4">
        <div className="flex items-center justify-between bg-white rounded-xl p-3 border border-gray-100">
          <button
            onClick={() => setMonthOffset((o) => o - 1)}
            className="w-8 h-8 flex items-center justify-center text-gray-500"
          >
            <i className="fa-solid fa-chevron-left text-sm"></i>
          </button>
          <span className="text-sm font-medium text-gray-700">{selectedMonthLabel}</span>
          <button
            onClick={() => setMonthOffset((o) => Math.min(o + 1, 0))}
            className="w-8 h-8 flex items-center justify-center text-gray-500"
            disabled={monthOffset >= 0}
          >
            <i className="fa-solid fa-chevron-right text-sm"></i>
          </button>
        </div>
      </div>

      {/* P&L Hero Card */}
      <div className="px-4 pt-4">
        <div className="bg-green-500 rounded-xl p-5 text-white">
          <p className="text-sm opacity-90 mb-1">আনুমানিক লাভ</p>
          <p className="text-3xl font-bold">৳{estimatedProfit.toLocaleString("bn-BD")}</p>
          <p className="text-xs opacity-70 mt-1">{selectedMonthLabel}</p>
        </div>
      </div>

      {/* Stats */}
      <div className="px-4 pt-4">
        <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm space-y-3">
          <StatRow label="মোট ক্রয়" value={`৳${totalPurchases.toLocaleString("bn-BD")}`} color="text-gray-800" />
          <StatRow label="ক্লোজিং স্টক (ক্রয়মূল্যে)" value={`৳${closingStockValue.toLocaleString("bn-BD")}`} color="text-gray-800" />
          <StatRow label="ক্লোজিং স্টক (খুচরায়)" value={`৳${closingStockRetail.toLocaleString("bn-BD")}`} color="text-gray-800" />
          <div className="border-t border-gray-100 pt-2">
            <StatRow label="আনুমানিক লাভ" value={`৳${estimatedProfit.toLocaleString("bn-BD")}`} color="text-green-600" />
          </div>
        </div>
      </div>

      {/* Category Breakdown */}
      <div className="px-4 pt-4">
        <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
          <h3 className="text-sm font-semibold text-gray-700 mb-3">ক্যাটাগরি অনুসারে</h3>
          {categoryBreakdown.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-3">কোনো তথ্য নেই</p>
          ) : (
            <div className="space-y-2.5">
              {categoryBreakdown.map(([cat, data]) => (
                <div key={cat} className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-700">{cat}</p>
                    <p className="text-xs text-gray-400">ক্রয়: ৳{data.purchases.toLocaleString("bn-BD")}</p>
                  </div>
                  <span className="text-sm font-medium text-green-600">
                    +৳{data.profit.toLocaleString("bn-BD")}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Wastage Alert */}
      {hasWastage && (
        <div className="px-4 pt-4">
          <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
            <div className="flex items-center gap-2">
              <i className="fa-solid fa-triangle-exclamation text-yellow-600"></i>
              <div>
                <h3 className="text-sm font-semibold text-yellow-700">অপচয় / ক্ষতি</h3>
                <p className="text-xs text-yellow-600 mt-0.5">
                  এই মাসে {monthAdjustments.length}টি সমন্বয় করা হয়েছে
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="h-6"></div>
    </div>
  );
}

function StatRow({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="flex justify-between text-sm">
      <span className="text-gray-500">{label}</span>
      <span className={`font-medium ${color}`}>{value}</span>
    </div>
  );
}
