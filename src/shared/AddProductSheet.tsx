import { useState } from "react";
import type { Product, Unit } from "@/types/domain";
import { Sheet } from "@/shared/Sheet";
import { useT, useLang } from "@/i18n/useT";
import { useAppStore } from "@/store/AppStore";
import { categories } from "@/data/seed";

interface Props {
  open: boolean;
  onClose: () => void;
  initial?: Product;
  onSaved?: (id: string) => void;
}

const units: Unit[] = ["kg", "g", "L", "mL", "piece", "pack", "dozen"];

const emojiSuggestions = ["🍚", "🟠", "🛢️", "🍬", "🌶️", "🧅", "🥔", "🧂", "🌾", "🥚", "🥛", "🍵", "🧼", "🍞", "🍅", "🥬", "🍌", "🍎"];

export function AddProductSheet({ open, onClose, initial, onSaved }: Props) {
  const t = useT();
  const lang = useLang();
  const { addProduct, updateProduct } = useAppStore();
  const isEdit = !!initial;

  const [bn, setBn] = useState(initial?.names.bn ?? "");
  const [en, setEn] = useState(initial?.names.en ?? "");
  const [aliases, setAliases] = useState(initial?.names.aliases.join(", ") ?? "");
  const [sku, setSku] = useState(initial?.sku ?? "");
  const [category, setCategory] = useState<string>(initial?.category ?? categories[0]);
  const [unit, setUnit] = useState<Unit>(initial?.unit ?? "kg");
  const [emoji, setEmoji] = useState(initial?.emoji ?? "📦");
  const [sellingPrice, setSellingPrice] = useState(initial?.sellingPrice.amount.toString() ?? "");
  const [costPrice, setCostPrice] = useState(initial?.costPrice?.amount.toString() ?? "");
  const [reorderLevel, setReorderLevel] = useState(initial?.reorderLevel.toString() ?? "5");

  const canSave =
    bn.trim().length > 0 &&
    en.trim().length > 0 &&
    sku.trim().length > 0 &&
    Number(sellingPrice) > 0;

  const submit = () => {
    if (!canSave) return;
    const aliasArr = aliases.split(",").map((s) => s.trim()).filter(Boolean);
    const data = {
      sku: sku.trim(),
      names: { bn: bn.trim(), en: en.trim(), aliases: aliasArr },
      category,
      unit,
      emoji,
      sellingPrice: { amount: Number(sellingPrice), currency: "BDT" as const },
      costPrice: costPrice ? { amount: Number(costPrice), currency: "BDT" as const } : undefined,
      reorderLevel: Number(reorderLevel) || 0
    };
    if (isEdit && initial) {
      updateProduct(initial.id, data);
      onSaved?.(initial.id);
    } else {
      const p = addProduct(data);
      onSaved?.(p.id);
    }
    onClose();
  };

  return (
    <Sheet open={open} onClose={onClose} title={isEdit ? t("apTitleEdit") : t("apTitleAdd")}>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <div className="field">
          <label className="field-label">{lang === "bn" ? "আইকন" : "Icon"}</label>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {emojiSuggestions.map((e) => (
              <button
                key={e}
                onClick={() => setEmoji(e)}
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 10,
                  fontSize: 20,
                  background: emoji === e ? "var(--primary-soft)" : "var(--bg-elev-2)",
                  border: emoji === e ? "1px solid var(--primary)" : "1px solid var(--line)"
                }}
              >
                {e}
              </button>
            ))}
          </div>
        </div>

        <div className="field">
          <label className="field-label">{t("apNameBn")}</label>
          <input className="input bn" value={bn} onChange={(e) => setBn(e.target.value)} placeholder="যেমন: চিনি" />
        </div>

        <div className="field">
          <label className="field-label">{t("apNameEn")}</label>
          <input className="input" value={en} onChange={(e) => setEn(e.target.value)} placeholder="e.g. Sugar" />
        </div>

        <div className="field">
          <label className="field-label">{t("apAliasesLabel")}</label>
          <input className="input" value={aliases} onChange={(e) => setAliases(e.target.value)} placeholder="chini, cheeni, sugar" />
          <span className="field-help">{t("apAliasesHint")}</span>
        </div>

        <div className="field-row">
          <div className="field">
            <label className="field-label">{t("pdSku")}</label>
            <input className="input" value={sku} onChange={(e) => setSku(e.target.value)} placeholder="SG-WHT-1" />
          </div>
          <div className="field">
            <label className="field-label">{t("pdUnit")}</label>
            <select className="select" value={unit} onChange={(e) => setUnit(e.target.value as Unit)}>
              {units.map((u) => <option key={u} value={u}>{u}</option>)}
            </select>
          </div>
        </div>

        <div className="field">
          <label className="field-label">{t("pdCategory")}</label>
          <select className="select" value={category} onChange={(e) => setCategory(e.target.value)}>
            {categories.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        <div className="field-row">
          <div className="field">
            <label className="field-label">{t("pdSellingPrice")}</label>
            <input className="input" inputMode="decimal" value={sellingPrice} onChange={(e) => setSellingPrice(e.target.value)} placeholder="0" />
          </div>
          <div className="field">
            <label className="field-label">{t("pdCostPrice")}</label>
            <input className="input" inputMode="decimal" value={costPrice} onChange={(e) => setCostPrice(e.target.value)} placeholder="0" />
          </div>
        </div>

        <div className="field">
          <label className="field-label">{t("pdReorderLevel")}</label>
          <input className="input" inputMode="decimal" value={reorderLevel} onChange={(e) => setReorderLevel(e.target.value)} />
          <span className="field-help">{lang === "bn" ? "এর নিচে গেলে সতর্ক করবে" : "Warn when stock falls below"}</span>
        </div>

        <div style={{ display: "flex", gap: 10, marginTop: 6 }}>
          <button className="btn btn-ghost btn-block" onClick={onClose}>{t("cancel")}</button>
          <button className="btn btn-primary btn-block" disabled={!canSave} onClick={submit} style={{ opacity: canSave ? 1 : 0.5 }}>
            {t("save")}
          </button>
        </div>
      </div>
    </Sheet>
  );
}
