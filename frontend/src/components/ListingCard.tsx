"use client";
import { useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";
import Heart from "./Heart";
import { fmtRange, money, nightsBetween } from "@/lib/dates";
import { onImgError } from "@/lib/img";
import type { ListingCardT } from "@/lib/types";

export default function ListingCard({ l, query = "" }: { l: ListingCardT; query?: string }) {
  const [i, setI] = useState(0);
  const p = new URLSearchParams(query.replace(/^\?/, ""));
  const ci = p.get("check_in") || "", co = p.get("check_out") || "";
  const nights = ci && co ? nightsBetween(ci, co) : 0;
  const go = (d: number) => (e: React.MouseEvent) => { e.preventDefault(); e.stopPropagation(); setI((i + d + l.images.length) % l.images.length); };
  return (
    <Link href={`/listings/${l.id}${query}`} className="group block">
      <div className="relative aspect-square overflow-hidden rounded-xl bg-[#EBEBEB]">
        <img src={l.images[i]} alt={l.title} loading="lazy" onError={onImgError} className="h-full w-full object-cover" />
        {l.is_superhost && <span className="absolute left-3 top-3 rounded-full bg-white px-3 py-1 text-xs font-semibold shadow">Guest favourite</span>}
        <Heart id={l.id} initial={l.is_wishlisted} className="absolute right-3 top-3" />
        {l.images.length > 1 && (<>
          <button aria-label="Previous photo" onClick={go(-1)} className={`absolute left-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full bg-white/90 opacity-0 shadow transition hover:scale-105 group-hover:opacity-100 focus:opacity-100 ${i === 0 ? "!hidden" : ""}`}><ChevronLeft size={16} /></button>
          <button aria-label="Next photo" onClick={go(1)} className={`absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full bg-white/90 opacity-0 shadow transition hover:scale-105 group-hover:opacity-100 focus:opacity-100 ${i === l.images.length - 1 ? "!hidden" : ""}`}><ChevronRight size={16} /></button>
          <div className="absolute bottom-2.5 left-1/2 flex -translate-x-1/2 gap-1">
            {l.images.slice(0, 5).map((_, k) => <span key={k} className={`h-1.5 w-1.5 rounded-full ${k === i ? "bg-white" : "bg-white/60"}`} />)}
          </div>
        </>)}
      </div>
      <div className="mt-3 flex justify-between gap-2">
        <div className="min-w-0 text-[15px] leading-snug">
          <div className="truncate font-semibold">{l.city}, {l.country}</div>
          <div className="truncate text-ink-soft">Hosted by {l.host_name}</div>
          <div className="truncate text-ink-soft">{nights > 0 ? fmtRange(ci, co) : `${l.bedrooms} bedroom${l.bedrooms === 1 ? "" : "s"} · ${l.max_guests} guests`}</div>
          <div className="mt-1">
            {nights > 0
              ? <><span className="font-semibold underline">{money(l.price_per_night * nights)}</span> for {nights} night{nights > 1 ? "s" : ""}</>
              : <><span className="font-semibold">{money(l.price_per_night)}</span> night</>}
          </div>
        </div>
        <div className="flex shrink-0 items-start gap-1 text-[15px]">
          <Star size={13} className="mt-1 fill-ink" />{l.rating ? l.rating.toFixed(2) : "New"}
        </div>
      </div>
    </Link>
  );
}

export const CardSkeleton = () => (
  <div><div className="skeleton aspect-square" /><div className="skeleton mt-3 h-4 w-2/3" /><div className="skeleton mt-2 h-4 w-1/2" /><div className="skeleton mt-2 h-4 w-1/3" /></div>
);
