import { useState } from "react";
import { useParams, Navigate } from "react-router-dom";
import { TopBar } from "@/shared/TopBar";
import { useAppStore } from "@/store/AppStore";
import { useT, useLang } from "@/i18n/useT";
import { fmtMoney, fmtNumber, fmtRelative, fmtUnit, classNames } from "@/lib/format";
import { IconCart, IconTruck, IconEdit, IconTrash, IconReturn } from "@/shared/icons";
import { StockMovementSheet } from "@/shared/StockMovementSheet";
import { AddProductSheet } from "@/shared/AddProductSheet";
import type { MovementReason } from "@/types/domain";
import { useNavigate } from "react-router-dom";

type Tab = "details" | "stock" | "history";

export function ProductDetailPage() {
  const { id = "" } = useParams();
  const t = useT();
  const lang = useLang();
  const nav = useNavigate();
  const { productById, levelOf, movementsOf, deleteProduct } = useAppStore();
  const product = productById(id);
  const [tab, setTab] = useState<Tab>("details");
  const [movementOpen, setMovementOpen] = useState<{ reason: MovementReason } | null>(null);
  const [editOpen, setEditOpen] = useState(false);

  if (!product) return <Navigate to="/inventory" replace />;
  const qty = levelOf(product.id);
  const movements = movementsOf(product.id);
  const low = qty < product.reorderLevel;

  const remove = () => {
    if (confirm(lang === "bn" ? "এই পণ্য মুছে দিতে চান?" : "Delete this product?")) {
      deleteProduct(product.id);
      nav("/inventory");
    }
  };

  return (
    <>
      <TopBar
        back
        title={<span className="bn">{product.names.bn}</span>}
        subtitle={`${product.names.en} · ${product.sku}`}
        right={
          <button className="btn-icon btn btn-ghost" onClick={() => setEditOpen(true)} aria-label="edit">
            <IconEdit style={{ width: 18, height: 18 }} />
          </button>
        }
      />

      <main className="app-main">
        {/* Hero */}
        <div
          className="card"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 16,
            padding: 18,
            background: "linear-gradient(135deg, var(--bg-elev-2), var(--bg-elev-1))"
          }}
        >
          <div className="thumb" style={{ width: 64, height: 64, fontSize: 32 }}>{product.emoji}</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 11, color: "var(--text-mute)", textTransform: "uppercase", letterSpacing: 0.5 }}>
              {t("pdCurrentStock")}
            </div>
            <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
              <span style={{ fontSize: 32, fontWeight: 700, color: low ? "var(--warn)" : "var(--text)" }}>
                {fmtNumber(qty, lang, qty % 1 ? 2 : 0)}
              </span>
              <span style={{ color: "var(--text-mute)" }}>{fmtUnit(product.unit, lang)}</span>
            </div>
            <div style={{ display: "flex", gap: 6, marginTop: 6, flexWrap: "wrap" }}>
              {low && <span className="pill warn">⚠️ {lang === "bn" ? "কম স্টক" : "Low stock"}</span>}
              <span className="pill bn">{product.category}</span>
            </div>
          </div>
        </div>

        {/* Quick action grid */}
        <div className="section-title">
          <span className="grow">{t("pdAdjustStock")}</span>
        </div>
        <div className="reason-grid">
          <button onClick={() => setMovementOpen({ reason: "sale" })}>
            <span className="emoji"><IconCart /></span><span>{t("mvSale")}</span>
          </button>
          <button onClick={() => setMovementOpen({ reason: "purchase" })}>
            <span className="emoji"><IconTruck /></span><span>{t("mvPurchase")}</span>
          </button>
          <button onClick={() => setMovementOpen({ reason: "adjustment" })}>
            <span className="emoji"><IconEdit /></span><span>{t("mvAdjustment")}</span>
          </button>
          <button onClick={() => setMovementOpen({ reason: "wastage" })}>
            <span className="emoji"><IconTrash /></span><span>{t("mvWastage")}</span>
          </button>
          <button onClick={() => setMovementOpen({ reason: "return" })}>
            <span className="emoji"><IconReturn /></span><span>{t("mvReturn")}</span>
          </button>
        </div>

        <div className="tabs" style={{ marginTop: 18 }}>
          <button className={classNames(tab === "details" && "active")} onClick={() => setTab("details")}>{t("pdTabDetails")}</button>
          <button className={classNames(tab === "history" && "active")} onClick={() => setTab("history")}>{t("pdTabHistory")}</button>
        </div>

        {tab === "details" && (
          <div className="card" style={{ marginTop: 12 }}>
            <Kv k={t("pdSku")} v={product.sku} />
            <Kv k={t("pdCategory")} v={<span className="bn">{product.category}</span>} />
            <Kv k={t("pdUnit")} v={fmtUnit(product.unit, lang)} />
            <Kv k={t("pdSellingPrice")} v={fmtMoney(product.sellingPrice, lang)} />
            {product.costPrice && <Kv k={t("pdCostPrice")} v={fmtMoney(product.costPrice, lang)} />}
            <Kv k={t("pdReorderLevel")} v={`${fmtNumber(product.reorderLevel, lang)} ${fmtUnit(product.unit, lang)}`} />
            <Kv
              k={t("pdAliases")}
              v={
                <div style={{ display: "flex", flexWrap: "wrap", gap: 4, justifyContent: "flex-end" }}>
                  {product.names.aliases.map((a) => (
                    <span key={a} className="pill" style={{ fontSize: 11 }}>{a}</span>
                  ))}
                </div>
              }
            />
            <hr className="divider" />
            <button className="btn btn-danger btn-block" onClick={remove}>
              <IconTrash style={{ width: 16, height: 16 }} /> {lang === "bn" ? "পণ্য মুছুন" : "Delete product"}
            </button>
          </div>
        )}

        {tab === "history" && (
          <div className="card" style={{ marginTop: 12, padding: 0 }}>
            {movements.length === 0 ? (
              <div className="empty">
                <div className="icon">📭</div>
                {lang === "bn" ? "কোনো লেনদেন নেই" : "No movements yet"}
              </div>
            ) : (
              movements.map((m, i) => {
                const add = m.delta > 0;
                return (
                  <div
                    key={m.id}
                    style={{
                      display: "flex",
                      gap: 12,
                      padding: "12px 14px",
                      borderTop: i === 0 ? 0 : "1px solid var(--line)"
                    }}
                  >
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>
                        {labelForReason(m.reason, lang)} {m.note && <span style={{ color: "var(--text-mute)", fontWeight: 400 }}>· {m.note}</span>}
                      </div>
                      <div style={{ color: "var(--text-mute)", fontSize: 12 }}>
                        {m.actor} · {fmtRelative(m.occurredAt, lang)}
                      </div>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <div style={{ color: add ? "var(--ok)" : "var(--danger)", fontWeight: 700 }}>
                        {add ? "+" : ""}{fmtNumber(m.delta, lang, m.delta % 1 ? 2 : 0)} {fmtUnit(product.unit, lang)}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </main>

      {movementOpen && (
        <StockMovementSheet
          open
          product={product}
          defaultReason={movementOpen.reason}
          onClose={() => setMovementOpen(null)}
        />
      )}
      <AddProductSheet open={editOpen} onClose={() => setEditOpen(false)} initial={product} />
    </>
  );
}

function Kv({ k, v }: { k: React.ReactNode; v: React.ReactNode }) {
  return (
    <div className="kv">
      <span className="k">{k}</span>
      <span className="v">{v}</span>
    </div>
  );
}

function labelForReason(r: MovementReason, lang: "bn" | "en"): string {
  const map: Record<MovementReason, { bn: string; en: string }> = {
    sale: { bn: "বিক্রয়", en: "Sale" },
    purchase: { bn: "ক্রয়", en: "Purchase" },
    adjustment: { bn: "সমন্বয়", en: "Adjustment" },
    wastage: { bn: "অপচয়", en: "Wastage" },
    return: { bn: "ফেরত", en: "Return" }
  };
  return map[r][lang];
}
