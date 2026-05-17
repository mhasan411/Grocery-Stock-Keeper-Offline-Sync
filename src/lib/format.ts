import type { Money, Unit } from "@/types/domain";
import type { Lang } from "@/i18n/strings";

const enDigits = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];
const bnDigits = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

export function toBnDigits(s: string): string {
  let out = "";
  for (const ch of s) {
    const i = enDigits.indexOf(ch);
    out += i >= 0 ? bnDigits[i] : ch;
  }
  return out;
}

export function fmtNumber(n: number, lang: Lang, fractionDigits = 0): string {
  const fixed = n.toLocaleString("en-US", {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: Math.max(fractionDigits, 2)
  });
  return lang === "bn" ? toBnDigits(fixed) : fixed;
}

export function fmtMoney(m: Money, lang: Lang): string {
  const n = fmtNumber(m.amount, lang, 0);
  return lang === "bn" ? `৳${n}` : `BDT ${n}`;
}

const unitLabel: Record<Unit, { bn: string; en: string }> = {
  kg: { bn: "কেজি", en: "kg" },
  g: { bn: "গ্রাম", en: "g" },
  L: { bn: "লিটার", en: "L" },
  mL: { bn: "মিলি", en: "mL" },
  piece: { bn: "টি", en: "pc" },
  pack: { bn: "প্যাক", en: "pack" },
  dozen: { bn: "ডজন", en: "doz" }
};

export function fmtUnit(u: Unit, lang: Lang): string {
  return unitLabel[u][lang];
}

export function fmtRelative(iso: string, lang: Lang): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const min = Math.floor(diffMs / 60_000);
  if (min < 1) return lang === "bn" ? "এইমাত্র" : "just now";
  if (min < 60) return lang === "bn" ? `${toBnDigits(String(min))} মিনিট আগে` : `${min}m ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return lang === "bn" ? `${toBnDigits(String(hr))} ঘণ্টা আগে` : `${hr}h ago`;
  const d = Math.floor(hr / 24);
  return lang === "bn" ? `${toBnDigits(String(d))} দিন আগে` : `${d}d ago`;
}

export function classNames(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}
