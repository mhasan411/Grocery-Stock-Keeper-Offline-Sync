import { useState } from "react";
import type { MovementReason, Product } from "@/types/domain";
import { Sheet } from "@/shared/Sheet";
import { useT, useLang } from "@/i18n/useT";
import { useAppStore } from "@/store/AppStore";
import { fmtUnit } from "@/lib/format";
import { IconCart, IconTruck, IconEdit, IconTrash, IconReturn, IconPlus, IconMinus } from "@/shared/icons";

interface Props {
  product: Product;
  open: boolean;
  onClose: () => void;
  defaultReason?: MovementReason;
}

const reasonMeta: Record<MovementReason, { sign: 1 | -1 }> = {
  sale: { sign: -1 },
  purchase: { sign: 1 },
  adjustment: { sign: 1 }, // user picks +/-
  wastage: { sign: -1 },
  return: { sign: 1 }
};

export function StockMovementSheet({ product, open, onClose, defaultReason = "sale" }: Props) {
  const t = useT();
  const lang = useLang();
  const { addMovement, levelOf } = useAppStore();
  const [reason, setReason] = useState<MovementReason>(defaultReason);
  const [qty, setQty] = useState<number>(1);
  const [note, setNote] = useState<string>("");
  const [adjustSign, setAdjustSign] = useState<1 | -1>(1);

  const sign = reason === "adjustment" ? adjustSign : reasonMeta[reason].sign;
  const previewLevel = levelOf(product.id) + sign * qty;

  const submit = () => {
    if (qty <= 0) return;
    addMovement({
      productId: product.id,
      delta: sign * qty,
      reason,
      note: note.trim() || undefined
    });
    setQty(1);
    setNote("");
    onClose();
  };

  return (
    <Sheet open={open} onClose={onClose} title={<span className="bn">{product.names.bn}</span>}>
      <div className="card-title">{lang === "bn" ? "কারণ" : "Reason"}</div>
      <div className="reason-grid" style={{ marginBottom: 16 }}>
        <ReasonBtn active={reason === "sale"} onClick={() => setReason("sale")} icon={<IconCart />} label={t("mvSale")} />
        <ReasonBtn active={reason === "purchase"} onClick={() => setReason("purchase")} icon={<IconTruck />} label={t("mvPurchase")} />
        <ReasonBtn active={reason === "adjustment"} onClick={() => setReason("adjustment")} icon={<IconEdit />} label={t("mvAdjustment")} />
        <ReasonBtn active={reason === "wastage"} onClick={() => setReason("wastage")} icon={<IconTrash />} label={t("mvWastage")} />
        <ReasonBtn active={reason === "return"} onClick={() => setReason("return")} icon={<IconReturn />} label={t("mvReturn")} />
      </div>

      {reason === "adjustment" && (
        <div className="tabs" style={{ marginBottom: 16 }}>
          <button className={adjustSign === 1 ? "active" : ""} onClick={() => setAdjustSign(1)}>+ {lang === "bn" ? "যোগ" : "Add"}</button>
          <button className={adjustSign === -1 ? "active" : ""} onClick={() => setAdjustSign(-1)}>− {lang === "bn" ? "বিয়োগ" : "Subtract"}</button>
        </div>
      )}

      <div className="field-label">{t("mvQuantity")} ({fmtUnit(product.unit, lang)})</div>
      <div style={{ display: "flex", justifyContent: "center", margin: "8px 0 14px" }}>
        <div className="stepper">
          <button onClick={() => setQty(Math.max(0, qty - 1))} aria-label="decrement"><IconMinus style={{ width: 20, height: 20 }} /></button>
          <input
            inputMode="decimal"
            value={qty}
            onChange={(e) => {
              const n = Number(e.target.value);
              if (!Number.isNaN(n)) setQty(Math.max(0, n));
            }}
          />
          <button onClick={() => setQty(qty + 1)} aria-label="increment"><IconPlus style={{ width: 20, height: 20 }} /></button>
        </div>
      </div>

      <div className="banner info" style={{ marginBottom: 14 }}>
        <span>{lang === "bn" ? "নতুন স্টক হবে" : "New stock will be"}:</span>
        <strong style={{ marginLeft: "auto" }}>
          {previewLevel} {fmtUnit(product.unit, lang)}
        </strong>
      </div>

      <div className="field" style={{ marginBottom: 14 }}>
        <label className="field-label">{t("mvNote")}</label>
        <input
          className="input"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder={lang === "bn" ? "যেমন: পচে গিয়েছে" : "e.g. spoiled batch"}
        />
      </div>

      <div style={{ display: "flex", gap: 10 }}>
        <button className="btn btn-ghost btn-block" onClick={onClose}>{t("mvCancel")}</button>
        <button className="btn btn-primary btn-block" onClick={submit}>{t("mvSave")}</button>
      </div>
    </Sheet>
  );
}

function ReasonBtn(props: { active: boolean; onClick: () => void; icon: React.ReactNode; label: string }) {
  return (
    <button className={props.active ? "active" : ""} onClick={props.onClick}>
      <span className="emoji" style={{ display: "inline-flex" }}>{props.icon}</span>
      <span>{props.label}</span>
    </button>
  );
}
