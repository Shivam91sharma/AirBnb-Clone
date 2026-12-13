"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Luggage } from "lucide-react";
import { api } from "@/lib/api";
import { fmtShort, money2, today } from "@/lib/dates";
import type { Booking } from "@/lib/types";
import { useApp } from "@/components/Providers";

export default function Trips() {
  const { toast, ready } = useApp();
  const [trips, setTrips] = useState<Booking[] | null>(null);
  const load = useCallback(() => { api<Booking[]>("/api/bookings/me").then(setTrips).catch(() => setTrips([])); }, []);
  useEffect(() => { if (ready) load(); }, [ready, load]);

  const cancel = async (b: Booking) => {
    if (!window.confirm(`Cancel your stay in ${b.listing_city}? The dates will be released.`)) return;
    try { await api(`/api/bookings/${b.id}/cancel`, { method: "POST" }); toast("Reservation cancelled"); load(); }
    catch (e) { toast(e instanceof Error ? e.message : "Couldn't cancel", "err"); }
  };

  const t = today();
  const upcoming = (trips || []).filter((b) => b.status === "confirmed" && b.check_out >= t);
  const past = (trips || []).filter((b) => b.status === "confirmed" && b.check_out < t);
  const cancelled = (trips || []).filter((b) => b.status === "cancelled");

  const Group = ({ title, list }: { title: string; list: Booking[] }) => list.length === 0 ? null : (
    <section className="mb-10">
      <h2 className="mb-4 text-[22px] font-semibold">{title}</h2>
      <div className="grid gap-5 md:grid-cols-2">
        {list.map((b) => (
          <div key={b.id} className={`flex overflow-hidden rounded-xl border border-line ${b.status === "cancelled" ? "opacity-60" : ""}`}>
            <Link href={`/listings/${b.listing_id}`} className="w-40 shrink-0"><img src={b.listing_image || ""} alt="" className="h-full w-full object-cover" /></Link>
            <div className="flex flex-1 flex-col p-4">
              <div className="text-xs text-ink-soft">Booking #{b.id}</div>
              <Link href={`/listings/${b.listing_id}`} className="font-semibold hover:underline">{b.listing_title}</Link>
              <div className="text-sm text-ink-soft">{b.listing_city}</div>
              <div className="mt-2 text-sm">{fmtShort(b.check_in)} – {fmtShort(b.check_out)} · {b.nights} night{b.nights > 1 ? "s" : ""} · {b.guests} guest{b.guests > 1 ? "s" : ""}</div>
              <div className="mt-1 text-sm font-semibold">{money2(b.total)}</div>
              <div className="mt-auto flex gap-4 pt-3 text-sm font-semibold">
                {b.status === "confirmed" && b.check_in > t && <button className="underline" onClick={() => cancel(b)}>Cancel</button>}
                {b.can_review && <Link className="text-rausch underline" href={`/listings/${b.listing_id}#reviews`}>Leave a review</Link>}
                {b.status === "cancelled" && <span className="text-ink-soft">Cancelled</span>}
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );

  return (
    <div className="mx-auto max-w-[1120px] px-5 py-10 md:px-10">
      <h1 className="mb-8 text-[32px] font-semibold">Trips</h1>
      {trips === null && <div className="grid gap-5 md:grid-cols-2"><div className="skeleton h-40" /><div className="skeleton h-40" /></div>}
      {trips && trips.length === 0 && (
        <div className="py-16 text-center"><Luggage size={48} strokeWidth={1.2} className="mx-auto text-ink-soft" /><h2 className="mt-4 text-2xl font-semibold">No trips booked… yet!</h2><p className="mt-1 text-ink-soft">Time to dust off your bags and start planning your next adventure.</p><Link href="/" className="btn-dark mt-6 inline-block">Start searching</Link></div>
      )}
      <Group title="Upcoming" list={upcoming} /><Group title="Where you've been" list={past} /><Group title="Cancelled" list={cancelled} />
    </div>
  );
}
