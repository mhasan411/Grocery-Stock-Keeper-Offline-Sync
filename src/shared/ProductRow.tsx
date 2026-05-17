import { useNavigate } from "react-router-dom";
import type { Product, SearchSource } from "@/types/domain";
import { useAppStore } from "@/store/AppStore";
import { fmtMoney, fmtNumber, fmtUnit } from "@/lib/format";
import { useLang } from "@/i18n/useT";

interface ProductRowProps {
  product: Product;
  // Optional: shown when this row is in a search result list
  sources?: readonly SearchSource[];
  score?: number;
}

const sourceLabel: Record<SearchSource, string> = {
  lexical: "match",
  alias: "alias",
  phonetic: "phonetic",
  semantic: "semantic"
};

export function ProductRow({ product, sources, score }: ProductRowProps) {
  const lang = useLang();
  const { levelOf } = useAppStore();
  const nav = useNavigate();
  const qty = levelOf(product.id);
  const low = qty < product.reorderLevel;

  return (
    <button
      className="product-row"
      onClick={() => nav(`/inventory/${product.id}`)}
      aria-label={product.names.bn}
    >
      <div className="thumb" aria-hidden>{product.emoji}</div>
      <div className="info">
        <div className="name-bn bn">{product.names.bn}</div>
        <div className="name-en">
          {product.names.en} · {fmtMoney(product.sellingPrice, lang)}/{fmtUnit(product.unit, lang)}
        </div>
        {sources && sources.length > 0 && (
          <div style={{ display: "flex", gap: 4, marginTop: 6, flexWrap: "wrap" }}>
            {sources.map((s) => (
              <span key={s} className="pill primary" style={{ padding: "2px 8px", fontSize: 10 }}>
                {sourceLabel[s]}
              </span>
            ))}
            {typeof score === "number" && (
              <span className="pill" style={{ padding: "2px 8px", fontSize: 10 }}>
                {(score * 100).toFixed(0)}%
              </span>
            )}
          </div>
        )}
      </div>
      <div className="stock">
        <div className="qty" style={{ color: low ? "var(--warn)" : undefined }}>
          {fmtNumber(qty, lang, qty % 1 ? 1 : 0)}
        </div>
        <div className="unit">{fmtUnit(product.unit, lang)}</div>
        {low && <div className="pill warn" style={{ marginTop: 4, padding: "1px 6px", fontSize: 9 }}>{lang === "bn" ? "কম" : "low"}</div>}
      </div>
    </button>
  );
}
