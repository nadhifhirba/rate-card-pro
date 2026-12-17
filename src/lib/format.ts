export const rp = (n: number) => `Rp\u00a0${Math.round(n).toLocaleString("id-ID")}`;

export const localISO = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export const fmtDate = (value: string) => {
  if (!value) return "-";
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  const dt = m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : new Date(value);
  if (Number.isNaN(dt.getTime())) return value;
  return new Intl.DateTimeFormat("id-ID", { day: "2-digit", month: "short", year: "numeric" }).format(dt);
};

export const MAX_PRICE = 1_000_000_000;
export const MAX_QTY = 10_000;

const WIB = "Asia/Jakarta";

export const todayWIB = (now: Date = new Date()) => {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: WIB, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(now);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
};

export const isoWIB = (ms: number) => todayWIB(new Date(ms));

export const addDays = (iso: string, days: number) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return iso;
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]) + days));
  return d.toISOString().slice(0, 10);
};

export const daysBetween = (from: string, to: string) => {
  const a = Date.parse(`${from}T00:00:00Z`);
  const b = Date.parse(`${to}T00:00:00Z`);
  return Number.isNaN(a) || Number.isNaN(b) ? 0 : Math.round((b - a) / 86_400_000);
};

export const digitsOnly = (raw: string) => raw.replace(/\D/g, "").replace(/^0+(?=\d)/, "");

export const groupDigits = (digits: string) => (digits === "" ? "" : Number(digits).toLocaleString("id-ID"));

export interface Totals {
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
}

export const totals = (
  items: { qty: number; unitPrice: number }[],
  discount: number,
  discountType: "%" | "fixed",
  taxRate: number,
): Totals => {
  const subtotal = items.reduce((s, i) => s + (Number.isFinite(i.qty * i.unitPrice) ? Math.max(0, i.qty) * Math.max(0, i.unitPrice) : 0), 0);
  const d = Math.max(0, discount || 0);
  const disc = Math.min(subtotal, Math.round(discountType === "%" ? subtotal * (Math.min(d, 100) / 100) : d));
  const tax = Math.round((subtotal - disc) * (Math.max(0, taxRate || 0) / 100));
  return { subtotal, discount: disc, tax, total: subtotal - disc + tax };
};

export type Terms = "full" | "dp50" | "three";

export const TERMS: { id: Terms; label: string; parts: { name: string; share: number; after: number }[] }[] = [
  { id: "full", label: "Lunas sekaligus", parts: [{ name: "Pelunasan", share: 100, after: 0 }] },
  {
    id: "dp50",
    label: "DP 50%, pelunasan 50%",
    parts: [
      { name: "Uang muka (DP)", share: 50, after: 0 },
      { name: "Pelunasan", share: 50, after: 14 },
    ],
  },
  {
    id: "three",
    label: "Tiga termin 30, 40, 30",
    parts: [
      { name: "Termin 1, mulai kerja", share: 30, after: 0 },
      { name: "Termin 2, draf disetujui", share: 40, after: 14 },
      { name: "Termin 3, serah terima", share: 30, after: 28 },
    ],
  },
];

export const schedule = (total: number, terms: Terms, due: string) => {
  const plan = TERMS.find((t) => t.id === terms) ?? TERMS[0];
  let left = total;
  return plan.parts.map((p, i) => {
    const amount = i === plan.parts.length - 1 ? left : Math.round((total * p.share) / 100);
    left -= amount;
    return { name: p.name, share: p.share, amount, due: addDays(due, p.after) };
  });
};

export const unitNoun = (unit: string) => unit.trim().replace(/^(per|\/)\s*/i, "") || "unit";

export const priceLine = (price: number, unit: string) => `${rp(price)} per\u00a0${unitNoun(unit)}`;
