import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getProduct, saveProduct } from "@/db";
import { defaultCategories, defaultUnits } from "@/types";
import type { Unit } from "@/types";

export function ProductForm() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);

  const [nameBn, setNameBn] = useState("");
  const [nameEn, setNameEn] = useState("");
  const [aliases, setAliases] = useState("");
  const [sku, setSku] = useState("");
  const [category, setCategory] = useState(defaultCategories[0] as string);
  const [manufacturer, setManufacturer] = useState("");
  const [unit, setUnit] = useState<Unit>("piece");
  const [costPrice, setCostPrice] = useState("");
  const [wholesalePrice, setWholesalePrice] = useState("");
  const [retailPrice, setRetailPrice] = useState("");
  const [reorderLevel, setReorderLevel] = useState("");
  const [rev, setRev] = useState<string | undefined>();

  useEffect(() => {
    if (id) loadProduct(id);
  }, [id]);

  async function loadProduct(productId: string) {
    try {
      const prod = await getProduct(productId);
      if (prod) {
        setNameBn(prod.nameBn);
        setNameEn(prod.nameEn);
        setAliases(prod.aliases.join(", "));
        setSku(prod.sku);
        setCategory(prod.category);
        setManufacturer(prod.manufacturer);
        setUnit(prod.unit);
        setCostPrice(String(prod.costPrice));
        setWholesalePrice(String(prod.wholesalePrice));
        setRetailPrice(String(prod.retailPrice));
        setReorderLevel(String(prod.reorderLevel));
        setRev(prod._rev);
      }
    } catch (e) {
      console.error("Load product error:", e);
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!nameBn.trim()) return;

    setSaving(true);
    try {
      const saved = await saveProduct({
        _id: id,
        _rev: rev,
        nameBn: nameBn.trim(),
        nameEn: nameEn.trim(),
        aliases: aliases.split(",").map((a) => a.trim()).filter(Boolean),
        sku: sku.trim(),
        category,
        manufacturer: manufacturer.trim(),
        unit,
        costPrice: Number(costPrice) || 0,
        wholesalePrice: Number(wholesalePrice) || 0,
        retailPrice: Number(retailPrice) || 0,
        reorderLevel: Number(reorderLevel) || 5,
      });
      navigate(`/products/${saved._id}`, { replace: true });
    } catch (e) {
      console.error("Save product error:", e);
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
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="text-gray-600">
            <i className="fa-solid fa-arrow-left text-lg"></i>
          </button>
          <h1 className="text-lg font-semibold text-gray-800">
            {isEdit ? "পণ্য সম্পাদনা" : "নতুন পণ্য যোগ"}
          </h1>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="px-4 py-5 space-y-4">
        <FormField label="পণ্যের নাম (বাংলা) *">
          <input
            type="text"
            value={nameBn}
            onChange={(e) => setNameBn(e.target.value)}
            required
            className="form-input"
            placeholder="যেমন: বাসমতী চাল"
          />
        </FormField>

        <FormField label="Product Name (English)">
          <input
            type="text"
            value={nameEn}
            onChange={(e) => setNameEn(e.target.value)}
            className="form-input"
            placeholder="e.g. Basmati Rice"
          />
        </FormField>

        <FormField label="বিকল্প নাম (কমা দিয়ে আলাদা)">
          <input
            type="text"
            value={aliases}
            onChange={(e) => setAliases(e.target.value)}
            className="form-input"
            placeholder="যেমন: basmoti, basmoti chal"
          />
        </FormField>

        <FormField label="SKU">
          <input
            type="text"
            value={sku}
            onChange={(e) => setSku(e.target.value)}
            className="form-input"
            placeholder="যেমন: RICE-001"
          />
        </FormField>

        <FormField label="ক্যাটাগরি">
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="form-input">
            {defaultCategories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </FormField>

        <FormField label="কোম্পানি / ব্র্যান্ড">
          <input
            type="text"
            value={manufacturer}
            onChange={(e) => setManufacturer(e.target.value)}
            className="form-input"
            placeholder="যেমন: Pran, ACI"
          />
        </FormField>

        <FormField label="ইউনিট">
          <select value={unit} onChange={(e) => setUnit(e.target.value as Unit)} className="form-input">
            {defaultUnits.map((u) => (
              <option key={u.value} value={u.value}>
                {u.label} ({u.value})
              </option>
            ))}
          </select>
        </FormField>

        {/* Prices */}
        <div className="grid grid-cols-3 gap-3">
          <FormField label="ক্রয় মূল্য (৳)">
            <input
              type="number"
              value={costPrice}
              onChange={(e) => setCostPrice(e.target.value)}
              className="form-input"
              placeholder="0"
            />
          </FormField>
          <FormField label="পাইকারী (৳)">
            <input
              type="number"
              value={wholesalePrice}
              onChange={(e) => setWholesalePrice(e.target.value)}
              className="form-input"
              placeholder="0"
            />
          </FormField>
          <FormField label="খুচরা (৳)">
            <input
              type="number"
              value={retailPrice}
              onChange={(e) => setRetailPrice(e.target.value)}
              className="form-input"
              placeholder="0"
            />
          </FormField>
        </div>

        <FormField label="রিঅর্ডার লেভেল">
          <input
            type="number"
            value={reorderLevel}
            onChange={(e) => setReorderLevel(e.target.value)}
            className="form-input"
            placeholder="5"
          />
        </FormField>

        {/* Save Button */}
        <button
          type="submit"
          disabled={saving || !nameBn.trim()}
          className="w-full bg-brand text-white py-3 rounded-xl font-medium text-sm disabled:opacity-50 active:opacity-90 transition-opacity"
        >
          {saving ? (
            <span>সংরক্ষণ হচ্ছে...</span>
          ) : (
            <span>{isEdit ? "আপডেট করুন" : "পণ্য সংরক্ষণ করুন"}</span>
          )}
        </button>
      </form>
    </div>
  );
}

function FormField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-medium text-gray-600 mb-1.5">{label}</label>
      {children}
    </div>
  );
}
