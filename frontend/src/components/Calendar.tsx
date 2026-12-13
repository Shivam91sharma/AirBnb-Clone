"use client";
import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { addDays, fmtMonthYear, iso, parse, today } from "@/lib/dates";

type Range = { check_in: string; check_out: string };
type Props = {
  start: string; end: string; onChange: (start: string, end: string) => void;
  blocked?: Range[]; months?: number;
};

const WEEK = ["S", "M", "T", "W", "T", "F", "S"];

export default function Calendar({ start, end, onChange, blocked = [], months = 2 }: Props) {
  const [cursor, setCursor] = useState(() => { const d = parse(start || today()); d.setDate(1); return d; });
  const [hover, setHover] = useState("");
  const t = today();

  // a night is blocked if some existing booking covers it (check-out day itself stays free: same-day turnover)
  const nightBlocked = (d: string) => blocked.some((r) => r.check_in <= d && d < r.check_out);
  const rangeFree = (a: string, b: string) => { for (let d = a; d < b; d = addDays(d, 1)) if (nightBlocked(d)) return false; return true; };

  const canStart = (d: string) => d >= t && !nightBlocked(d);
  const canEnd = (d: string) => !!start && !end && d > start && rangeFree(start, d);

  const click = (d: string) => {
    if (!start || end) { if (canStart(d)) onChange(d, ""); return; }
    if (canEnd(d)) onChange(start, d);
    else if (canStart(d)) onChange(d, "");
  };

  const grids = useMemo(() => Array.from({ length: months }, (_, i) => {
    const first = new Date(cursor.getFullYear(), cursor.getMonth() + i, 1);
    const lead = first.getDay();
    const days = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
    const cells: (string | null)[] = Array(lead).fill(null);
    for (let n = 1; n <= days; n++) cells.push(iso(new Date(first.getFullYear(), first.getMonth(), n)));
    return { label: fmtMonthYear(iso(first)), cells };
  }), [cursor, months]);

  const shift = (n: number) => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + n, 1));
  const edge = end || (start && hover && canEnd(hover) ? hover : "");

  return (
    <div className="relative flex gap-8">
      <button aria-label="Previous month" onClick={() => shift(-1)} disabled={cursor <= parse(t) && cursor.getMonth() === new Date().getMonth() && cursor.getFullYear() === new Date().getFullYear()}
        className="absolute left-0 top-0 grid h-8 w-8 place-items-center rounded-full hover:bg-wash disabled:opacity-20"><ChevronLeft size={18} /></button>
      <button aria-label="Next month" onClick={() => shift(1)} className="absolute right-0 top-0 grid h-8 w-8 place-items-center rounded-full hover:bg-wash"><ChevronRight size={18} /></button>
      {grids.map((g, gi) => (
        <div key={g.label} className={`w-[17rem] ${gi > 0 ? "hidden md:block" : ""}`}>
          <div className="mb-3 text-center text-base font-semibold">{g.label}</div>
          <div className="grid grid-cols-7 text-center text-xs text-ink-soft">{WEEK.map((w, i) => <div key={i} className="py-2">{w}</div>)}</div>
          <div className="grid grid-cols-7">
            {g.cells.map((d, i) => {
              if (!d) return <div key={i} />;
              const past = d < t;
              const isStart = d === start, isEnd = d === end;
              const inRange = !!start && !!edge && d > start && d < edge;
              const choosingEnd = !!start && !end;
              const disabled = past || (choosingEnd ? !(canEnd(d) || canStart(d)) : !canStart(d));
              const struck = past || nightBlocked(d);
              const sel = isStart || isEnd;
              return (
                <div key={i} className={`relative flex h-11 items-center justify-center ${inRange ? "bg-wash" : ""} ${isStart && edge ? "rounded-l-full bg-wash" : ""} ${isEnd ? "rounded-r-full bg-wash" : ""}`}>
                  <button disabled={disabled} onClick={() => click(d)} onMouseEnter={() => setHover(d)} aria-label={d} aria-pressed={sel}
                    className={`h-10 w-10 rounded-full text-sm transition ${sel ? "bg-ink font-semibold text-white" : disabled ? "cursor-not-allowed text-[#C4C4C4]" : "hover:border hover:border-ink"} ${struck && !sel ? "line-through" : ""}`}>
                    {parse(d).getDate()}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
