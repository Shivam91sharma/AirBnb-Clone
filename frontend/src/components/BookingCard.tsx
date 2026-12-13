"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Star } from "lucide-react";
import Calendar from "./Calendar";
import GuestPicker from "./GuestPicker";
import { api, qs } from "@/lib/api";
import { fmtShort, money, money2, nightsBetween } from "@/lib/dates";
import type { ListingDetailT, Quote } from "@/lib/types";
import { useApp } from "./Providers";

export default function BookingCard({ l, start, end, guests, setDates, setGuests }: {
  l: ListingDetailT; start: string; end: string; guests: number;
  setDates: (a: string, b: string) => void; setGuests: (n: number) => void;
}) {
  const router = useRouter();
  const { user, toast } = useApp();
  const [open, setOpen] = useState<"" | "dates" | "guests">("");
  const [quote, setQuote] = useState<Quote | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(""); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  useEffect(() => {
    if (!start || !end) { setQuote(null); return; }
    api<Quote>(`/api/listings/${l.id}/quote${qs({ check_in: start, check_out: end })}`).then(setQuote).catch(() => setQuote(null));
  }, [l.id, start, end]);

  const isOwner = user?.id === l.host.id;
  const reserve = () => {
    if (!start || !end) { setOpen("dates"); toast("Select your check-in and check-out dates", "err"); return; }
    if (isOwner) { toast("You can't book your own listing", "err"); return; }
    router.push(`/listings/${l.id}/book${qs({ check_in: start, check_out: end, guests })}`);
  };
  const box = "cursor-pointer p-3 text-left";

  return (
    <div ref={ref} className="rounded-xl border border-line p-6 shadow-card">
      <div className="mb-5 flex items-end justify-between">
        <div><span className="text-2xl font-semibold">{money(l.price_per_night)}</span> <span className="text-ink-soft">night</span></div>
        {l.rating && <div className="flex items-center gap-1 text-sm"><Star size={13} className="fill-ink" />{l.rating.toFixed(2)} · <span className="text-ink-soft underline">{l.review_count} reviews</span></div>}
      </div>
      <div className="relative">
        <div className="grid grid-cols-2 overflow-hidden rounded-t-lg border border-ink">
          <button className={`${box} border-r border-ink ${open === "dates" ? "bg-wash" : ""}`} onClick={() => setOpen("dates")}><div className="text-[10px] font-bold uppercase">Check-in</div><div className="text-sm">{start ? fmtShort(start) : "Add date"}</div></button>
          <button className={`${box} ${open === "dates" ? "bg-wash" : ""}`} onClick={() => setOpen("dates")}><div className="text-[10px] font-bold uppercase">Checkout</div><div className="text-sm">{end ? fmtShort(end) : "Add date"}</div></button>
        </div>
        <button className={`${box} w-full rounded-b-lg border border-t-0 border-ink ${open === "guests" ? "bg-wash" : ""}`} onClick={() => setOpen("guests")}>
          <div className="text-[10px] font-bold uppercase">Guests</div><div className="text-sm">{guests} guest{guests > 1 ? "s" : ""}</div>
        </button>
        {open === "dates" && (
          <div className="pop absolute right-0 top-full z-30 mt-2 rounded-2xl bg-white p-6 shadow-pop">
            <Calendar start={start} end={end} blocked={l.booked_ranges} months={1} onChange={(a, b) => { setDates(a, b); if (b) setOpen(""); }} />
            <div className="mt-3 flex justify-end gap-4 text-sm"><button className="font-semibold underline" onClick={() => setDates("", "")}>Clear dates</button><button className="font-semibold underline" onClick={() => setOpen("")}>Close</button></div>
          </div>
        )}
        {open === "guests" && (
          <div className="pop absolute right-0 top-full z-30 mt-2 w-full rounded-2xl bg-white p-5 shadow-pop">
            <GuestPicker value={guests} onChange={setGuests} max={l.max_guests} />
            <p className="mt-2 text-xs text-ink-soft">This place has a maximum of {l.max_guests} guests.</p>
          </div>
        )}
      </div>
      <button className="btn-primary mt-4 w-full" onClick={reserve}>{start && end ? "Reserve" : "Check availability"}</button>
      {quote && (
        <div className="mt-4">
          <p className="text-center text-sm text-ink-soft">You won't be charged</p>
          <div className="mt-4 space-y-3 text-base">
            <Row k={`${money2(quote.price_per_night)} × ${quote.nights} night${quote.nights > 1 ? "s" : ""}`} v={money2(quote.subtotal)} />
            <Row k="Cleaning fee" v={money2(quote.cleaning_fee)} />
            <Row k="Airbnb service fee" v={money2(quote.service_fee)} />
          </div>
          <div className="mt-4 flex justify-between border-t border-line pt-4 font-semibold"><span>Total before taxes</span><span>{money2(quote.total)}</span></div>
        </div>
      )}
      {!quote && start && end && nightsBetween(start, end) < 1 && null}
    </div>
  );
}
const Row = ({ k, v }: { k: string; v: string }) => <div className="flex justify-between"><span className="underline">{k}</span><span>{v}</span></div>;
