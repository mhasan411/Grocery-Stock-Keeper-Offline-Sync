import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getAllProducts, getAllPurchases, computeAllStockLevels, getPurchasesByMonth } from "@/db";
import type { Product, Purchase, StockLevel } from "@/types";
import { unitLabel } from "@/types";

export function Dashboard() {
  const navigate = useNavigate();
  const [products, setProducts] = useState<Product[]>([]);
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [monthPurchases, setMonthPurchases] = useState<Purchase[]>([]);
  const [stockLevels, setStockLevels] = useState<Map<string, StockLevel>>(new Map());
  const [loading, setLoading] = useState(true);

  const currentMonth = new Date().toISOString().slice(0, 7);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const [prods, allPurch, monthPurch, levels] = await Promise.all([
        getAllProducts(),
        getAllPurchases(),
        getPurchasesByMonth(currentMonth),
        computeAllStockLevels(),
      ]);
      setProducts(prods);
      setPurchases(allPurch);
      setMonthPurchases(monthPurch);
      setStockLevels(levels);
    } catch (e) {
      console.error("Dashboard load error:", e);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-400">লোড হচ্ছে...</p>
      </div>
    );
  }

  // Computations
  const totalStockValue = products.reduce((sum, p) => {
    const level = stockLevels.get(p._id);
    return sum + (level?.currentQty ?? 0) * p.retailPrice;
  }, 0);

  const monthTotalPurchase = monthPurchases.reduce((sum, p) => sum + p.totalCost, 0);

  const estimatedProfit = products.reduce((sum, p) => {
    const level = stockLevels.get(p._id);
    const qty = level?.currentQty ?? 0;
    return sum + qty * (p.retailPrice - p.costPrice);
  }, 0);

  const lowStockProducts = products.filter((p) => {
    const level = stockLevels.get(p._id);
    return (level?.currentQty ?? 0) < p.reorderLevel;
  });

  const recentPurchases = purchases.slice(0, 5);

  const quickActions = [
    { icon: "fa-plus-circle", label: "পণ্য যোগ", color: "bg-teal-50 text-brand", to: "/products/new" },
    { icon: "fa-truck", label: "মাল এসেছে", color: "bg-orange-50 text-orange-500", to: "/purchase" },
    { icon: "fa-clipboard-check", label: "স্টক গণনা", color: "bg-blue-50 text-blue-500", to: "/stock-count" },
    { icon: "fa-chart-pie", label: "রিপোর্ট", color: "bg-purple-50 text-purple-500", to: "/reports" },
  ];

  return (
    <div>
      {/* Teal Header */}
      <div className="bg-brand rounded-b-3xl px-5 pt-8 pb-14 text-white">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-lg font-semibold">Grocery Stock Keeper</h1>
            <p className="text-brand-light text-xs opacity-80">অফলাইন স্টক ম্যানেজমেন্ট</p>
          </div>
          <div className="w-9 h-9 bg-white/20 rounded-full flex items-center justify-center">
            <i className="fa-solid fa-store text-sm"></i>
          </div>
        </div>
        <div className="text-center">
          <p className="text-xs text-teal-200 mb-1">মোট স্টক মূল্য</p>
          <p className="text-3xl font-bold">৳{totalStockValue.toLocaleString("bn-BD")}</p>
        </div>
      </div>

      {/* Stat Cards (overlapping header) */}
      <div className="px-4 -mt-8 grid grid-cols-2 gap-3 mb-4">
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <p className="text-xs text-gray-500 mb-1">এই মাসের ক্রয়</p>
          <p className="text-lg font-semibold text-gray-800">৳{monthTotalPurchase.toLocaleString("bn-BD")}</p>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <p className="text-xs text-gray-500 mb-1">আনুমানিক লাভ</p>
          <p className="text-lg font-semibold text-green-600">৳{estimatedProfit.toLocaleString("bn-BD")}</p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="px-4 mb-5">
        <div className="grid grid-cols-4 gap-3">
          {quickActions.map((action) => (
            <button
              key={action.label}
              onClick={() => navigate(action.to)}
              className="flex flex-col items-center gap-1.5"
            >
              <div className={`w-12 h-12 rounded-full flex items-center justify-center ${action.color}`}>
                <i className={`fa-solid ${action.icon} text-lg`}></i>
              </div>
              <span className="text-xs text-gray-600 leading-tight text-center">{action.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Low Stock Alert */}
      {lowStockProducts.length > 0 && (
        <div className="px-4 mb-4">
          <div className="bg-red-50 border border-red-100 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <i className="fa-solid fa-triangle-exclamation text-red-500"></i>
              <h3 className="text-sm font-semibold text-red-700">স্টক কম!</h3>
              <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full ml-auto">
                {lowStockProducts.length}টি পণ্য
              </span>
            </div>
            <div className="space-y-1.5">
              {lowStockProducts.slice(0, 3).map((p) => (
                <div
                  key={p._id}
                  className="flex justify-between items-center text-sm cursor-pointer"
                  onClick={() => navigate(`/products/${p._id}`)}
                >
                  <span className="text-gray-700">{p.nameBn}</span>
                  <span className="text-red-600 font-medium">
                    {stockLevels.get(p._id)?.currentQty ?? 0} {unitLabel(p.unit)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Recent Activity */}
      <div className="px-4 mb-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-gray-700">সাম্প্রতিক কার্যকলাপ</h3>
          <button onClick={() => navigate("/purchase")} className="text-xs text-brand">
            সব দেখুন
          </button>
        </div>
        {recentPurchases.length === 0 ? (
          <div className="bg-white rounded-xl p-6 text-center border border-gray-100">
            <i className="fa-solid fa-inbox text-3xl text-gray-300 mb-2"></i>
            <p className="text-sm text-gray-400">কোনো কার্যকলাপ নেই</p>
            <button
              onClick={() => navigate("/purchase")}
              className="mt-2 text-sm text-brand font-medium"
            >
              প্রথম ক্রয় যোগ করুন
            </button>
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-gray-100 divide-y divide-gray-50">
            {recentPurchases.map((purch) => {
              const prod = products.find((p) => p._id === purch.productId);
              return (
                <div key={purch._id} className="px-4 py-3 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-800">{prod?.nameBn ?? "অজানা পণ্য"}</p>
                    <p className="text-xs text-gray-400">{purch.date}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-gray-700">৳{purch.totalCost.toLocaleString("bn-BD")}</p>
                    <p className="text-xs text-gray-400">{purch.qty} {prod ? unitLabel(prod.unit) : ""}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Monthly P&L Summary */}
      <div className="px-4 mb-6">
        <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
          <h3 className="text-sm font-semibold text-gray-700 mb-3">এই মাসের সারসংক্ষেপ</h3>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">মোট ক্রয়</span>
              <span className="text-gray-800">৳{monthTotalPurchase.toLocaleString("bn-BD")}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">মোট পণ্য</span>
              <span className="text-gray-800">{products.length}টি</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">স্টক মূল্য (খুচরা)</span>
              <span className="text-gray-800">৳{totalStockValue.toLocaleString("bn-BD")}</span>
            </div>
            <div className="border-t border-gray-100 pt-2 flex justify-between text-sm font-medium">
              <span className="text-gray-700">আনুমানিক লাভ</span>
              <span className="text-green-600">৳{estimatedProfit.toLocaleString("bn-BD")}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
