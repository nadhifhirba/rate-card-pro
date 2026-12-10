export const rp = (n: number) => `Rp\u00a0${Math.round(n).toLocaleString("id-ID")}`;

export const fmtDate = (value: string) => {
  if (!value) return "-";
  const dt = new Date(value);
  if (Number.isNaN(dt.getTime())) return value;
  return new Intl.DateTimeFormat("id-ID", { day: "2-digit", month: "short", year: "numeric" }).format(dt);
};

export const MAX_PRICE = 1_000_000_000;
export const MAX_QTY = 10_000;
