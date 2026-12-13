"use client";
import { Minus, Plus } from "lucide-react";

export default function GuestPicker({ value, onChange, max = 16 }: { value: number; onChange: (n: number) => void; max?: number }) {
  return (
    <div className="flex items-center justify-between gap-6 py-2">
      <div><div className="font-medium">Guests</div><div className="text-sm text-ink-soft">Ages 13 or above</div></div>
      <div className="flex items-center gap-3">
        <button aria-label="Fewer guests" disabled={value <= 1} onClick={() => onChange(value - 1)} className="grid h-8 w-8 place-items-center rounded-full border border-[#B0B0B0] enabled:hover:border-ink disabled:opacity-30"><Minus size={14} /></button>
        <span className="w-5 text-center">{value}</span>
        <button aria-label="More guests" disabled={value >= max} onClick={() => onChange(value + 1)} className="grid h-8 w-8 place-items-center rounded-full border border-[#B0B0B0] enabled:hover:border-ink disabled:opacity-30"><Plus size={14} /></button>
      </div>
    </div>
  );
}
