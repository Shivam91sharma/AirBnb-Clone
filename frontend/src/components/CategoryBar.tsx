"use client";
import { useRef } from "react";
import { ChevronLeft, ChevronRight, SlidersHorizontal } from "lucide-react";
import { CATEGORY_ICONS } from "@/lib/categories";
import { Flame } from "lucide-react";

export default function CategoryBar({ categories, active, onPick, onFilters, filterCount }: {
  categories: string[]; active: string; onPick: (c: string) => void; onFilters: () => void; filterCount: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const scroll = (d: number) => ref.current?.scrollBy({ left: d * 400, behavior: "smooth" });
  return (
    <div className="border-b border-line bg-white">
      <div className="mx-auto flex max-w-[1760px] items-center gap-4 px-5 py-3 md:px-10 xl:px-20">
        <button aria-label="Scroll left" onClick={() => scroll(-1)} className="hidden h-8 w-8 shrink-0 place-items-center rounded-full border border-line hover:shadow-card md:grid"><ChevronLeft size={14} /></button>
        <div ref={ref} className="no-scrollbar flex flex-1 gap-8 overflow-x-auto scroll-smooth">
          {categories.map((c) => {
            const Icon = CATEGORY_ICONS[c] || Flame;
            const on = active === c;
            return (
              <button key={c} onClick={() => onPick(on ? "" : c)} aria-pressed={on}
                className={`flex shrink-0 flex-col items-center gap-2 border-b-2 pb-2 pt-1 text-xs font-medium transition ${on ? "border-ink text-ink" : "border-transparent text-ink-soft hover:border-line hover:text-ink"}`}>
                <Icon size={24} strokeWidth={1.5} />{c}
              </button>
            );
          })}
        </div>
        <button aria-label="Scroll right" onClick={() => scroll(1)} className="hidden h-8 w-8 shrink-0 place-items-center rounded-full border border-line hover:shadow-card md:grid"><ChevronRight size={14} /></button>
        <button onClick={onFilters} className="relative flex shrink-0 items-center gap-2 rounded-xl border border-line px-4 py-3 text-xs font-semibold hover:border-ink">
          <SlidersHorizontal size={16} /><span className="hidden sm:inline">Filters</span>
          {filterCount > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-ink px-1 text-[10px] text-white">{filterCount}</span>}
        </button>
      </div>
    </div>
  );
}
