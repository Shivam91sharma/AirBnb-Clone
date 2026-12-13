"use client";
import { useEffect, useState } from "react";
import Modal from "./Modal";
import { api, qs } from "@/lib/api";
import type { Filters, Page } from "@/lib/types";

export type FilterState = { min_price: string; max_price: string; bedrooms: string; amenities: string[]; sort: string };

export default function FiltersModal({ meta, value, base, onApply, onClose }: {
  meta: Filters; value: FilterState; base: Record<string, string>; onApply: (f: FilterState) => void; onClose: () => void;
}) {
  const [f, setF] = useState(value);
  const [count, setCount] = useState<number | null>(null);
  const set = <K extends keyof FilterState>(k: K, v: FilterState[K]) => setF((p) => ({ ...p, [k]: v }));

  // live "Show N places" count, like Airbnb
  useEffect(() => {
    const t = setTimeout(() => {
      api<Page>(`/api/listings${qs({ ...base, min_price: f.min_price, max_price: f.max_price, bedrooms: f.bedrooms, amenities: f.amenities, page_size: 1 })}`)
        .then((p) => setCount(p.total)).catch(() => setCount(null));
    }, 250);
    return () => clearTimeout(t);
  }, [f, base]);

  const toggleAm = (a: string) => set("amenities", f.amenities.includes(a) ? f.amenities.filter((x) => x !== a) : [...f.amenities, a]);
  const rooms = ["", "1", "2", "3", "4"];

  return (
    <Modal title="Filters" onClose={onClose} wide
      footer={<>
        <button className="text-base font-semibold underline" onClick={() => setF({ min_price: "", max_price: "", bedrooms: "", amenities: [], sort: "recommended" })}>Clear all</button>
        <button className="btn-dark" onClick={() => onApply(f)}>{count === null ? "Show places" : `Show ${count} place${count === 1 ? "" : "s"}`}</button>
      </>}>
      <section className="border-b border-line pb-8">
        <h3 className="text-xl font-semibold">Sort by</h3>
        <div className="mt-4 flex flex-wrap gap-2">
          {[["recommended", "Recommended"], ["price_asc", "Price: low to high"], ["price_desc", "Price: high to low"], ["rating", "Top rated"]].map(([v, l]) => (
            <button key={v} onClick={() => set("sort", v)} className={`chip ${f.sort === v ? "!border-ink bg-wash font-semibold" : ""}`}>{l}</button>
          ))}
        </div>
      </section>
      <section className="border-b border-line py-8">
        <h3 className="text-xl font-semibold">Price range</h3>
        <p className="text-ink-soft">Nightly prices before fees and taxes</p>
        <div className="mt-4 flex items-center gap-4">
          <label className="flex-1 rounded-xl border border-[#B0B0B0] px-3 py-2"><span className="block text-xs text-ink-soft">Minimum</span>
            <input type="number" min={0} placeholder={`₹${Math.floor(meta.min_price)}`} value={f.min_price} onChange={(e) => set("min_price", e.target.value)} className="w-full outline-none" /></label>
          <span>–</span>
          <label className="flex-1 rounded-xl border border-[#B0B0B0] px-3 py-2"><span className="block text-xs text-ink-soft">Maximum</span>
            <input type="number" min={0} placeholder={`₹${Math.ceil(meta.max_price)}+`} value={f.max_price} onChange={(e) => set("max_price", e.target.value)} className="w-full outline-none" /></label>
        </div>
      </section>
      <section className="border-b border-line py-8">
        <h3 className="text-xl font-semibold">Bedrooms</h3>
        <div className="mt-4 flex gap-2">{rooms.map((r) => (
          <button key={r || "any"} onClick={() => set("bedrooms", r)} className={`chip min-w-16 ${f.bedrooms === r ? "!border-ink bg-ink text-white" : ""}`}>{r === "" ? "Any" : r === "4" ? "4+" : r}</button>
        ))}</div>
      </section>
      <section className="pt-8">
        <h3 className="text-xl font-semibold">Amenities</h3>
        <div className="mt-4 flex flex-wrap gap-2">{meta.amenities.map((a) => (
          <button key={a} onClick={() => toggleAm(a)} aria-pressed={f.amenities.includes(a)} className={`chip ${f.amenities.includes(a) ? "!border-ink bg-wash font-semibold" : ""}`}>{a}</button>
        ))}</div>
      </section>
    </Modal>
  );
}
