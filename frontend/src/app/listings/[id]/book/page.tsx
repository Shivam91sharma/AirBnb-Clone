"use client";
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, CheckCircle2, ShieldCheck } from "lucide-react";
import { api, qs } from "@/lib/api";
import { fmtLong, money2 } from "@/lib/dates";
import type { Booking, ListingDetailT, Quote } from "@/lib/types";
import { useApp } from "@/components/Providers";

function Checkout() {
  const { id } = useParams<{ id: string }>();
  const sp = useSearchParams();
  const router = useRouter();
  const { toast } = useApp();
  const ci = sp.get("check_in") || "", co = sp.get("check_out") || "", guests = Number(sp.get("guests")) || 1;
  const [l, setL] = useState<ListingDetailT | null>(null);
  const [q, setQ] = useState<Quote | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<Booking | null>(null);

  useEffect(() => {
    api<ListingDetailT>(`/api/listings/${id}`).then(setL).catch(() => router.replace("/"));
    if (ci && co) api<Quote>(`/api/listings/${id}/quote${qs({ check_in: ci, check_out: co })}`).then(setQ).catch(() => {});
  }, [id, ci, co, router]);

  const confirm = async () => {
    setBusy(true);
    try {
      const b = await api<Booking>("/api/bookings", { method: "POST", json: { listing_id: Number(id), check_in: ci, check_out: co, guests } });
      setDone(b); toast("Reservation confirmed");
    } catch (e) { toast(e instanceof Error ? e.message : "Booking failed", "err"); }
    finally { setBusy(false); }
  };

  const back = `/listings/${id}${qs({ check_in: ci, check_out: co, guests })}`;

  if (!l || !q) return <div className="mx-auto max-w-[1120px] px-5 py-10"><div className="skeleton h-96" /></div>;

  if (done) return (
    <div className="mx-auto max-w-xl px-5 py-16 text-center">
      <CheckCircle2 size={64} className="mx-auto text-green-600" strokeWidth={1.5} />
      <h1 className="mt-6 text-3xl font-semibold">You're going to {l.city}!</h1>
      <p className="mt-2 text-ink-soft">Booking #{done.id} is confirmed. {l.host.name} has been notified. The dates are now blocked on the listing.</p>
      <div className="mt-8 rounded-xl border border-line p-5 text-left">
        <div className="font-semibold">{l.title}</div>
        <div className="mt-1 text-sm text-ink-soft">{fmtLong(done.check_in)} → {fmtLong(done.check_out)} · {done.guests} guest{done.guests > 1 ? "s" : ""}</div>
        <div className="mt-3 flex justify-between border-t border-line pt-3 font-semibold"><span>Total</span><span>{money2(done.total)}</span></div>
      </div>
      <div className="mt-8 flex justify-center gap-3"><Link href="/trips" className="btn-primary">View my trips</Link><Link href="/" className="btn-ghost">Keep exploring</Link></div>
    </div>
  );

  return (
    <div className="mx-auto max-w-[1120px] px-5 py-8 md:px-10">
      <div className="mb-8 flex items-center gap-4"><Link href={back} aria-label="Back" className="grid h-8 w-8 place-items-center rounded-full hover:bg-wash"><ChevronLeft /></Link><h1 className="text-[32px] font-semibold">Review and confirm</h1></div>
      <div className="grid gap-16 lg:grid-cols-[1fr_420px]">
        <div>
          <h2 className="text-[22px] font-semibold">Your trip</h2>
          <div className="mt-4 space-y-4">
            <div className="flex justify-between"><div><div className="font-semibold">Dates</div><div className="text-ink-soft">{fmtLong(ci)} → {fmtLong(co)}</div></div><Link href={back} className="font-semibold underline">Edit</Link></div>
            <div className="flex justify-between"><div><div className="font-semibold">Guests</div><div className="text-ink-soft">{guests} guest{guests > 1 ? "s" : ""}</div></div><Link href={back} className="font-semibold underline">Edit</Link></div>
          </div>
          <hr className="my-8 border-line" />
          <h2 className="text-[22px] font-semibold">Payment</h2>
          <p className="mt-2 flex items-start gap-2 text-ink-soft"><ShieldCheck size={20} className="mt-0.5 shrink-0" />No payment is needed for this demo booking. Your dates are reserved as soon as you confirm.</p>
          <hr className="my-8 border-line" />
          <h2 className="text-[22px] font-semibold">Cancellation policy</h2>
          <p className="mt-2 text-ink-soft">Cancel any time before check-in from your Trips page and the dates are released.</p>
          <button className="btn-primary mt-8 w-full sm:w-64" disabled={busy} onClick={confirm}>{busy ? "Confirming…" : "Confirm booking"}</button>
        </div>
        <aside className="h-fit rounded-xl border border-line p-6 lg:sticky lg:top-28">
          <div className="flex gap-4 border-b border-line pb-6">
            <img src={l.images[0]} alt="" className="h-24 w-28 rounded-lg object-cover" />
            <div><div className="text-sm text-ink-soft">{l.city}, {l.country}</div><div className="font-medium">{l.title}</div></div>
          </div>
          <h3 className="mt-6 text-[22px] font-semibold">Price details</h3>
          <div className="mt-4 space-y-3">
            <div className="flex justify-between"><span>{money2(q.price_per_night)} × {q.nights} nights</span><span>{money2(q.subtotal)}</span></div>
            <div className="flex justify-between"><span>Cleaning fee</span><span>{money2(q.cleaning_fee)}</span></div>
            <div className="flex justify-between"><span>Airbnb service fee</span><span>{money2(q.service_fee)}</span></div>
          </div>
          <div className="mt-5 flex justify-between border-t border-line pt-5 font-semibold"><span>Total (INR)</span><span>{money2(q.total)}</span></div>
        </aside>
      </div>
    </div>
  );
}
export default function Page() { return <Suspense fallback={null}><Checkout /></Suspense>; }
