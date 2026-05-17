import { useMemo, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { TopBar } from "@/shared/TopBar";
import { useAppStore } from "@/store/AppStore";
import { useT, useLang } from "@/i18n/useT";
import { ProductRow } from "@/shared/ProductRow";
import { categories } from "@/data/seed";
import { IconPlus, IconSearch } from "@/shared/icons";
import { AddProductSheet } from "@/shared/AddProductSheet";
import { searchProducts } from "@/lib/search";
import { classNames } from "@/lib/format";

export function InventoryPage() {
  const t = useT();
  const lang = useLang();
  const { products, levelOf } = useAppStore();
  const [params, setParams] = useSearchParams();
  const nav = useNavigate();
  const filter = params.get("filter");
  const cat = params.get("cat");
  const [q, setQ] = useState("");
  const [addOpen, setAddOpen] = useState(false);

  const filtered = useMemo(() => {
    let list = products;
    if (filter === "low") {
      list = list.filter((p) => levelOf(p.id) < p.reorderLevel);
    }
    if (cat) {
      list = list.filter((p) => p.category === cat);
    }
    if (q.trim()) {
      const ranked = searchProducts(q, list, 100);
      return ranked.map((r) => r.product);
    }
    return list.slice().sort((a, b) => a.names.bn.localeCompare(b.names.bn, lang === "bn" ? "bn" : "en"));
  }, [products, levelOf, filter, cat, q, lang]);

  const setCat = (c: string | null) => {
    const next = new URLSearchParams(params);
    if (c) next.set("cat", c); else next.delete("cat");
    setParams(next, { replace: true });
  };
  const setFilter = (f: string | null) => {
    const next = new URLSearchParams(params);
    if (f) next.set("filter", f); else next.delete("filter");
    setParams(next, { replace: true });
  };

  return (
    <>
      <TopBar
        title={t("inventoryTitle")}
        right={
          <button className="btn-icon btn btn-primary" aria-label="add" onClick={() => setAddOpen(true)}>
            <IconPlus style={{ width: 18, height: 18 }} />
          </button>
        }
      />
      <main className="app-main">
        <div className="search-bar" style={{ marginBottom: 8 }}>
          <IconSearch />
          <input
            placeholder={t("inventorySearch")}
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          {q && (
            <button className="pill" onClick={() => setQ("")} style={{ height: 28 }}>×</button>
          )}
        </div>

        <div className="chip-row">
          <button className={classNames("chip", !filter && !cat && "active")} onClick={() => { setFilter(null); setCat(null); }}>
            {t("inventoryAll")}
          </button>
          <button className={classNames("chip", filter === "low" && "active")} onClick={() => setFilter(filter === "low" ? null : "low")}>
            ⚠️ {t("homeLowStock")}
          </button>
          {categories.map((c) => (
            <button key={c} className={classNames("chip bn", cat === c && "active")} onClick={() => setCat(cat === c ? null : c)}>
              {c}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="empty">
            <div className="icon">📦</div>
            <div style={{ marginBottom: 12 }}>{t("inventoryEmpty")}</div>
            <button className="btn btn-primary" onClick={() => setAddOpen(true)}>{t("inventoryAddFirst")}</button>
          </div>
        ) : (
          <div className="row-list">
            {filtered.map((p) => (
              <ProductRow key={p.id} product={p} />
            ))}
          </div>
        )}
      </main>

      <button className="fab" onClick={() => setAddOpen(true)} aria-label="add product">
        <IconPlus />
      </button>

      <AddProductSheet open={addOpen} onClose={() => setAddOpen(false)} onSaved={(id) => nav(`/inventory/${id}`)} />
    </>
  );
}
