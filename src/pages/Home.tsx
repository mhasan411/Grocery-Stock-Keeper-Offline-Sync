import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { TopBar } from "@/shared/TopBar";
import { useAppStore } from "@/store/AppStore";
import { useT, useLang } from "@/i18n/useT";
import { fmtMoney, fmtNumber, fmtRelative, fmtUnit } from "@/lib/format";
import { ProductRow } from "@/shared/ProductRow";
import { IconCart, IconTruck, IconPlus, IconAlertTriangle } from "@/shared/icons";
import { AddProductSheet } from "@/shared/AddProductSheet";
import { StockMovementSheet } from "@/shared/StockMovementSheet";
import type { MovementReason, Product } from "@/types/domain";

export function HomePage() {
  const t = useT();
  const lang = useLang();
  const nav = useNavigate();
  const { products, movements, levelOf, currentUser, isHost } = useAppStore();
  const [addOpen, setAddOpen] = useState(false);
  const [quickProduct, setQuickProduct] = useState<{ p: Product; reason: MovementReason } | null>(null);

  const stats = useMemo(() => {
    const totalProducts = products.length;
    const lowStock = products.filter((p) => levelOf(p.id) < p.reorderLevel);
    const todayMs = Date.now() - 24 * 60 * 60 * 1000;
    const todayMovements = movements.filter((m) => new Date(m.occurredAt).getTime() >= todayMs);
    const todaySales = todayMovements
      .filter((m) => m.reason === "sale")
      .reduce((acc, m) => {
        const p = products.find((pp) => pp.id === m.productId);
        if (!p) return acc;
        return acc + Math.abs(m.delta) * p.sellingPrice.amount;
      }, 0);
    const stockValue = products.reduce((acc, p) => {
      const q = levelOf(p.id);
      return acc + q * (p.costPrice?.amount ?? p.sellingPrice.amount);
    }, 0);
    return { totalProducts, lowStock, todaySales, stockValue, todayMovements };
  }, [products, movements, levelOf]);

  return (
    <>
      <TopBar
        title={
          <span>
            {t("homeGreeting")},{" "}
            <span style={{ color: "var(--primary)" }}>{currentUser}</span>
          </span>
        }
        subtitle={isHost ? t("syncHostBadge") : t("syncClientBadge")}
      />

      <main className="app-main">
        {/* Stat tiles */}
        <div className="stat-grid">
          <div className="stat-tile">
            <div className="label">{t("homeTotalProducts")}</div>
            <div className="value">{fmtNumber(stats.totalProducts, lang)}</div>
          </div>
          <div className={`stat-tile ${stats.lowStock.length > 0 ? "warn" : "ok"}`}>
            <div className="label">{t("homeLowStock")}</div>
            <div className="value">{fmtNumber(stats.lowStock.length, lang)}</div>
          </div>
          <div className="stat-tile">
            <div className="label">{t("homeTodaySales")}</div>
            <div className="value" style={{ fontSize: 22 }}>{fmtMoney({ amount: Math.round(stats.todaySales), currency: "BDT" }, lang)}</div>
          </div>
          <div className="stat-tile">
            <div className="label">{t("homeStockValue")}</div>
            <div className="value" style={{ fontSize: 22 }}>{fmtMoney({ amount: Math.round(stats.stockValue), currency: "BDT" }, lang)}</div>
          </div>
        </div>

        {/* Quick actions */}
        <div className="section-title">
          <span className="grow">{t("homeQuickActions")}</span>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }}>
          <QuickAction
            label={t("homeAddProduct")}
            icon={<IconPlus />}
            onClick={() => setAddOpen(true)}
          />
          <QuickAction
            label={t("homeRecordSale")}
            icon={<IconCart />}
            tone="primary"
            onClick={() => nav("/search")}
          />
          <QuickAction
            label={t("homeReceiveStock")}
            icon={<IconTruck />}
            onClick={() => nav("/inventory")}
          />
        </div>

        {/* Low stock */}
        {stats.lowStock.length > 0 && (
          <>
            <div className="section-title">
              <IconAlertTriangle style={{ width: 16, height: 16, color: "var(--warn)" }} />
              <span className="grow">{t("homeLowStockAlert")}</span>
              <button onClick={() => nav("/inventory?filter=low")}>{t("homeSeeAll")}</button>
            </div>
            <div className="row-list">
              {stats.lowStock.slice(0, 4).map((p) => (
                <ProductRow key={p.id} product={p} />
              ))}
            </div>
          </>
        )}

        {/* Recent activity */}
        <div className="section-title">
          <span className="grow">{t("homeRecentActivity")}</span>
        </div>
        <div className="card" style={{ padding: 0 }}>
          {stats.todayMovements.length === 0 && (
            <div className="empty">
              <div className="icon">📭</div>
              {lang === "bn" ? "আজ কোনো লেনদেন হয়নি" : "No activity yet today"}
            </div>
          )}
          {stats.todayMovements.slice(0, 8).map((m, i) => {
            const product = products.find((p) => p.id === m.productId);
            if (!product) return null;
            const isAdd = m.delta > 0;
            return (
              <div
                key={m.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  padding: "10px 14px",
                  borderTop: i === 0 ? 0 : "1px solid var(--line)"
                }}
              >
                <div className="thumb" style={{ width: 36, height: 36, fontSize: 18 }}>{product.emoji}</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="bn" style={{ fontWeight: 600, fontSize: 14, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                    {product.names.bn}
                  </div>
                  <div style={{ color: "var(--text-mute)", fontSize: 12 }}>
                    {m.actor} · {fmtRelative(m.occurredAt, lang)}
                  </div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ color: isAdd ? "var(--ok)" : "var(--danger)", fontWeight: 700, fontSize: 14 }}>
                    {isAdd ? "+" : ""}{fmtNumber(m.delta, lang, m.delta % 1 ? 1 : 0)}
                  </div>
                  <div style={{ color: "var(--text-mute)", fontSize: 11 }}>
                    {fmtUnit(product.unit, lang)} · {labelForReason(m.reason, lang)}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </main>

      <AddProductSheet open={addOpen} onClose={() => setAddOpen(false)} />
      {quickProduct && (
        <StockMovementSheet
          open
          product={quickProduct.p}
          defaultReason={quickProduct.reason}
          onClose={() => setQuickProduct(null)}
        />
      )}
    </>
  );
}

function QuickAction({
  label,
  icon,
  onClick,
  tone
}: {
  label: string;
  icon: React.ReactNode;
  onClick: () => void;
  tone?: "primary";
}) {
  return (
    <button
      className="card"
      onClick={onClick}
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        padding: 14,
        textAlign: "center",
        background: tone === "primary" ? "var(--primary-soft)" : undefined,
        borderColor: tone === "primary" ? "var(--primary)" : undefined,
        color: tone === "primary" ? "var(--primary)" : undefined,
        minHeight: 88
      }}
    >
      <span style={{ display: "inline-flex", width: 22, height: 22 }}>{icon}</span>
      <span style={{ fontSize: 12, fontWeight: 600 }}>{label}</span>
    </button>
  );
}

function labelForReason(r: MovementReason, lang: "bn" | "en"): string {
  const map: Record<MovementReason, { bn: string; en: string }> = {
    sale: { bn: "বিক্রয়", en: "Sale" },
    purchase: { bn: "ক্রয়", en: "Purchase" },
    adjustment: { bn: "সমন্বয়", en: "Adjust" },
    wastage: { bn: "অপচয়", en: "Wastage" },
    return: { bn: "ফেরত", en: "Return" }
  };
  return map[r][lang];
}
