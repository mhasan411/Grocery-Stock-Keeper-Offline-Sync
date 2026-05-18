import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import Fuse from "fuse.js";
import { getAllProducts, getAllPurchases, savePurchase, getPurchasesByMonth } from "@/db";
import type { Product, Purchase } from "@/types";
import { unitLabel } from "@/types";

export function PurchaseEntry() {
  const navigate = useNavigate();
  const [products, setProducts] = useState<Product[]>([]);
  const [recentPurchases, setRecentPurchases] = useState<Purchase[]>([]);
  const [loading, setLoading] = useState(true);

  // Form state
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [productSearch, setProductSearch] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const [qty, setQty] = useState("");
  const [unitCost, setUnitCost] = useState("");
  const [supplier, setSupplier] = useState("");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [saving, setSaving] = useState(false);

  const currentMonth = new Date().toISOString().slice(0, 7);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const [prods, monthPurchases] = await Promise.all([
        getAllProducts(),
        getPurchasesByMonth(currentMonth),
      ]);
      setProducts(prods);
      setRecentPurchases(monthPurchases);
    } catch (e) {
      console.error("PurchaseEntry load error:", e);
    } finally {
      setLoading(false);
    }
  }

  const fuse = useMemo(
    () =>
      new Fuse(products, {
        keys: ["nameBn", "nameEn", "aliases", "sku"],
        threshold: 0.4,
      }),
    [products]
  );

  const filteredProducts = useMemo(() => {
    if (!productSearch.trim()) return products.slice(0, 8);
    return fuse.search(productSearch).map((r) => r.item).slice(0, 8);
  }, [productSearch, products, fuse]);

  const total = (Number(qty) || 0) * (Number(unitCost) || 0);

  const monthTotal = recentPurchases.reduce((sum, p) => sum + p.totalCost, 0);

  async function handleSave() {
    if (!selectedProduct || !qty || !unitCost) return;

    setSaving(true);
    try {
      await savePurchase({
        productId: selectedProduct._id,
        qty: Number(qty),
        unitCost: Number(unitCost),
        supplier: supplier.trim(),
        date,
        createdBy: "Manager",
      });
      // Refresh
      const monthPurchases = await getPurchasesByMonth(currentMonth);
      setRecentPurchases(monthPurchases);
      // Reset form
      setSelectedProduct(null);
      setProductSearch("");
      setQty("");
      setUnitCost("");
      setSupplier("");
      setDate(new Date().toISOString().slice(0, 10));
    } catch (e) {
      console.error("Save purchase error:", e);
    } finally {
      setSaving(false);
    }
  }

  // Group recent purchases by date
  const groupedPurchases = useMemo(() => {
    const groups: Record<string, Purchase[]> = {};
    recentPurchases.forEach((p) => {
      const d = p.date.slice(0, 10);
      if (!groups[d]) groups[d] = [];
      groups[d].push(p);
    });
    return groups;
  }, [recentPurchases]);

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
          <h1 className="text-lg font-semibold text-gray-800">পণ্য ক্রয় (মাল এসেছে)</h1>
        </div>
        {/* Month summary */}
        <div className="flex gap-3">
          <div className="flex-1 bg-orange-50 rounded-lg p-2.5 text-center">
            <p className="text-xs text-orange-600">এই মাসে এন্ট্রি</p>
            <p className="text-lg font-bold text-orange-700">{recentPurchases.length}</p>
          </div>
          <div className="flex-1 bg-orange-50 rounded-lg p-2.5 text-center">
            <p className="text-xs text-orange-600">মোট পরিমাণ</p>
            <p className="text-lg font-bold text-orange-700">৳{monthTotal.toLocaleString("bn-BD")}</p>
          </div>
        </div>
      </div>

      {/* Form */}
      <div className="px-4 py-4 space-y-4">
        {/* Product Search/Select */}
        <div className="relative">
          <label className="block text-xs font-medium text-gray-600 mb-1.5">পণ্য নির্বাচন করুন *</label>
          <input
            type="text"
            value={selectedProduct ? selectedProduct.nameBn : productSearch}
            onChange={(e) => {
              setProductSearch(e.target.value);
              setSelectedProduct(null);
              setShowDropdown(true);
            }}
            onFocus={() => setShowDropdown(true)}
            placeholder="পণ্য খুঁজুন..."
            className="form-input"
          />
          {showDropdown && !selectedProduct && (
            <div className="absolute z-20 w-full mt-1 bg-white border border-gray-200 rounded-xl shadow-lg max-h-48 overflow-y-auto">
              {filteredProducts.map((p) => (
                <button
                  key={p._id}
                  onClick={() => {
                    setSelectedProduct(p);
                    setProductSearch(p.nameBn);
                    setShowDropdown(false);
                    if (!unitCost) setUnitCost(String(p.costPrice));
                  }}
                  className="w-full text-left px-4 py-2.5 hover:bg-gray-50 border-b border-gray-50 last:border-0"
                >
                  <p className="text-sm text-gray-800">{p.nameBn}</p>
                  <p className="text-xs text-gray-400">{p.category} • {p.manufacturer}</p>
                </button>
              ))}
              {filteredProducts.length === 0 && (
                <p className="text-sm text-gray-400 text-center py-3">কোনো পণ্য পাওয়া যায়নি</p>
              )}
            </div>
          )}
        </div>

        {/* Product info badge */}
        {selectedProduct && (
          <div className="bg-teal-50 rounded-lg p-3 flex items-center gap-3">
            <div className="flex-1">
              <p className="text-xs text-gray-500">
                {selectedProduct.category} • {selectedProduct.manufacturer} • {unitLabel(selectedProduct.unit)}
              </p>
            </div>
            <button
              onClick={() => {
                setSelectedProduct(null);
                setProductSearch("");
              }}
              className="text-gray-400"
            >
              <i className="fa-solid fa-xmark"></i>
            </button>
          </div>
        )}

        {/* Qty + Unit Cost */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">
              পরিমাণ ({selectedProduct ? unitLabel(selectedProduct.unit) : "ইউনিট"}) *
            </label>
            <input
              type="number"
              value={qty}
              onChange={(e) => setQty(e.target.value)}
              placeholder="0"
              className="form-input"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">একক মূল্য (৳) *</label>
            <input
              type="number"
              value={unitCost}
              onChange={(e) => setUnitCost(e.target.value)}
              placeholder="0"
              className="form-input"
            />
          </div>
        </div>

        {/* Total */}
        {total > 0 && (
          <div className="bg-gray-50 rounded-xl p-3 flex items-center justify-between">
            <span className="text-sm text-gray-600">মোট</span>
            <span className="text-lg font-bold text-gray-800">৳{total.toLocaleString("bn-BD")}</span>
          </div>
        )}

        {/* Supplier */}
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1.5">সরবরাহকারী</label>
          <input
            type="text"
            value={supplier}
            onChange={(e) => setSupplier(e.target.value)}
            placeholder="যেমন: করিম ভাই"
            className="form-input"
          />
        </div>

        {/* Date */}
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1.5">তারিখ</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="form-input"
          />
        </div>

        {/* Save Button */}
        <button
          onClick={handleSave}
          disabled={saving || !selectedProduct || !qty || !unitCost}
          className="w-full bg-brand text-white py-3 rounded-xl font-medium text-sm disabled:opacity-50 active:opacity-90 transition-opacity"
        >
          {saving ? "সংরক্ষণ হচ্ছে..." : "ক্রয় সংরক্ষণ করুন"}
        </button>
      </div>

      {/* Recent Purchases */}
      <div className="px-4 pb-6">
        <h3 className="text-sm font-semibold text-gray-700 mb-3">সাম্প্রতিক ক্রয়</h3>
        {Object.keys(groupedPurchases).length === 0 ? (
          <div className="bg-white rounded-xl p-6 text-center border border-gray-100">
            <p className="text-sm text-gray-400">এই মাসে কোনো ক্রয় নেই</p>
          </div>
        ) : (
          <div className="space-y-3">
            {Object.entries(groupedPurchases)
              .slice(0, 5)
              .map(([dateKey, purchases]) => (
                <div key={dateKey}>
                  <p className="text-xs text-gray-400 mb-1.5 font-medium">{dateKey}</p>
                  <div className="bg-white rounded-xl border border-gray-100 divide-y divide-gray-50">
                    {purchases.map((purch) => {
                      const prod = products.find((p) => p._id === purch.productId);
                      return (
                        <div key={purch._id} className="px-4 py-3 flex items-center justify-between">
                          <div>
                            <p className="text-sm font-medium text-gray-800">{prod?.nameBn ?? "অজানা"}</p>
                            <p className="text-xs text-gray-400">
                              {purch.qty} {prod ? unitLabel(prod.unit) : ""} × ৳{purch.unitCost}
                            </p>
                          </div>
                          <p className="text-sm font-medium text-gray-700">৳{purch.totalCost.toLocaleString("bn-BD")}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
          </div>
        )}
      </div>
    </div>
  );
}
