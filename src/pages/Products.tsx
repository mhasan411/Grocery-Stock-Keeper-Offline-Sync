import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import Fuse from "fuse.js";
import { getAllProducts, computeAllStockLevels } from "@/db";
import type { Product, StockLevel } from "@/types";
import { unitLabel, defaultCategories } from "@/types";
import { SearchBar } from "@/components/SearchBar";

type TabType = "category" | "manufacturer" | "all";

export function Products() {
  const navigate = useNavigate();
  const [products, setProducts] = useState<Product[]>([]);
  const [stockLevels, setStockLevels] = useState<Map<string, StockLevel>>(new Map());
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState<TabType>("all");
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [selectedManufacturer, setSelectedManufacturer] = useState<string>("");

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const [prods, levels] = await Promise.all([getAllProducts(), computeAllStockLevels()]);
      setProducts(prods);
      setStockLevels(levels);
    } catch (e) {
      console.error("Products load error:", e);
    } finally {
      setLoading(false);
    }
  }

  const fuse = useMemo(
    () =>
      new Fuse(products, {
        keys: ["nameBn", "nameEn", "aliases", "sku", "category", "manufacturer"],
        threshold: 0.4,
        includeScore: true,
      }),
    [products]
  );

  const filteredProducts = useMemo(() => {
    let result = products;

    // Search
    if (search.trim()) {
      result = fuse.search(search).map((r) => r.item);
    }

    // Category filter
    if (activeTab === "category" && selectedCategory) {
      result = result.filter((p) => p.category === selectedCategory);
    }

    // Manufacturer filter
    if (activeTab === "manufacturer" && selectedManufacturer) {
      result = result.filter((p) => p.manufacturer === selectedManufacturer);
    }

    return result;
  }, [products, search, activeTab, selectedCategory, selectedManufacturer, fuse]);

  const categories = useMemo(() => {
    const cats = new Set(products.map((p) => p.category));
    return [...cats];
  }, [products]);

  const manufacturers = useMemo(() => {
    const mfrs = new Set(products.map((p) => p.manufacturer));
    return [...mfrs];
  }, [products]);

  const tabs: { key: TabType; label: string }[] = [
    { key: "category", label: "ক্যাটাগরি" },
    { key: "manufacturer", label: "কোম্পানি" },
    { key: "all", label: "সব" },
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
      <div className="bg-white px-4 pt-6 pb-3 border-b border-gray-100">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate(-1)} className="text-gray-600">
              <i className="fa-solid fa-arrow-left text-lg"></i>
            </button>
            <h1 className="text-lg font-semibold text-gray-800">সব পণ্য</h1>
          </div>
          <button className="text-gray-500">
            <i className="fa-solid fa-filter"></i>
          </button>
        </div>
        <SearchBar value={search} onChange={setSearch} />
      </div>

      {/* Tabs */}
      <div className="px-4 pt-3">
        <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => {
                setActiveTab(tab.key);
                setSelectedCategory("");
                setSelectedManufacturer("");
              }}
              className={`flex-1 py-2 text-xs font-medium rounded-md transition-colors ${
                activeTab === tab.key ? "bg-white text-brand shadow-sm" : "text-gray-500"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Category chips */}
      {activeTab === "category" && (
        <div className="px-4 pt-3 overflow-x-auto">
          <div className="flex gap-2 pb-1">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat === selectedCategory ? "" : cat)}
                className={`whitespace-nowrap px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                  selectedCategory === cat
                    ? "bg-brand text-white border-brand"
                    : "bg-white text-gray-600 border-gray-200"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Manufacturer chips */}
      {activeTab === "manufacturer" && (
        <div className="px-4 pt-3 overflow-x-auto">
          <div className="flex gap-2 pb-1">
            {manufacturers.map((mfr) => (
              <button
                key={mfr}
                onClick={() => setSelectedManufacturer(mfr === selectedManufacturer ? "" : mfr)}
                className={`whitespace-nowrap px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                  selectedManufacturer === mfr
                    ? "bg-brand text-white border-brand"
                    : "bg-white text-gray-600 border-gray-200"
                }`}
              >
                {mfr}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Product List */}
      <div className="px-4 pt-4 pb-6 space-y-2">
        {filteredProducts.length === 0 ? (
          <div className="text-center py-12">
            <i className="fa-solid fa-box-open text-4xl text-gray-300 mb-3"></i>
            <p className="text-sm text-gray-400 mb-3">কোনো পণ্য পাওয়া যায়নি</p>
            <button
              onClick={() => navigate("/products/new")}
              className="text-sm text-brand font-medium"
            >
              + নতুন পণ্য যোগ করুন
            </button>
          </div>
        ) : (
          filteredProducts.map((product) => {
            const level = stockLevels.get(product._id);
            const qty = level?.currentQty ?? 0;
            const isLow = qty < product.reorderLevel;

            return (
              <div
                key={product._id}
                onClick={() => navigate(`/products/${product._id}`)}
                className={`bg-white rounded-xl p-4 border shadow-sm cursor-pointer active:bg-gray-50 transition-colors ${
                  isLow ? "border-red-200" : "border-gray-100"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-medium text-gray-800 truncate">{product.nameBn}</h3>
                      {isLow && (
                        <span className="text-[10px] bg-red-100 text-red-600 px-1.5 py-0.5 rounded-full font-medium">
                          কম!
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {product.manufacturer} • {product.category}
                    </p>
                  </div>
                  <div className="text-right ml-3">
                    <p className={`text-sm font-semibold ${isLow ? "text-red-600" : "text-gray-700"}`}>
                      {qty} {unitLabel(product.unit)}
                    </p>
                    <p className="text-xs text-gray-400">৳{product.retailPrice}</p>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* FAB */}
      <button
        onClick={() => navigate("/products/new")}
        className="fixed bottom-24 right-4 max-w-[412px] w-12 h-12 bg-brand rounded-full shadow-lg shadow-brand/30 flex items-center justify-center text-white text-lg active:scale-95 transition-transform z-40"
      >
        <i className="fa-solid fa-plus"></i>
      </button>
    </div>
  );
}
