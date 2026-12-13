// Dates are handled as plain "YYYY-MM-DD" strings to avoid timezone bugs.
export const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const parse = (s: string) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
export const today = () => iso(new Date());
export const addDays = (s: string, n: number) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
export const nightsBetween = (a: string, b: string) => Math.round((parse(b).getTime() - parse(a).getTime()) / 86400000);
export const fmtShort = (s: string) => parse(s).toLocaleDateString("en-US", { month: "short", day: "numeric" });
export const fmtLong = (s: string) => parse(s).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" });
export const fmtMonthYear = (s: string) => parse(s).toLocaleDateString("en-US", { month: "long", year: "numeric" });
// Prices are shown in Indian rupees with Indian digit grouping (e.g. ₹12,50,000)
export const money = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;
export const money2 = (n: number) => `₹${n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
/** "Dec 20 – 25" when both dates fall in one month, otherwise "Dec 28 – Jan 2" */
export const fmtRange = (a: string, b: string) => {
  const x = parse(a), y = parse(b);
  return x.getMonth() === y.getMonth() ? `${fmtShort(a)} – ${y.getDate()}` : `${fmtShort(a)} – ${fmtShort(b)}`;
};
