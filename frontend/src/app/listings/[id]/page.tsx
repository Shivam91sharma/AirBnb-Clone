"use client";
import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { Award, DoorOpen, MapPin, Share2, Star } from "lucide-react";
import BookingCard from "@/components/BookingCard";
import Heart from "@/components/Heart";
import PhotoGallery from "@/components/PhotoGallery";
import ReviewSection from "@/components/ReviewSection";
import Calendar from "@/components/Calendar";
import { GuestFavourite, MeetHost, ThingsToKnow } from "@/components/ListingExtras";
import { api } from "@/lib/api";
import { fmtShort, money } from "@/lib/dates";
import type { Booking, ListingDetailT } from "@/lib/types";
import { useApp } from "@/components/Providers";

function Detail() {
  const { id } = useParams<{ id: string }>();
  const sp = useSearchParams();
  const { user, toast } = useApp();
  const [l, setL] = useState<ListingDetailT | null>(null);
  const [err, setErr] = useState("");
  const [start, setStart] = useState(sp.get("check_in") || "");
  const [end, setEnd] = useState(sp.get("check_out") || "");
  const [guests, setGuests] = useState(Number(sp.get("guests")) || 1);
  const [canReview, setCanReview] = useState(false);

  const load = useCallback(() => {
    api<ListingDetailT>(`/api/listings/${id}`).then(setL).catch((e) => setErr(e.message));
    api<Booking[]>("/api/bookings/me").then((b) => setCanReview(b.some((x) => x.listing_id === Number(id) && x.can_review))).catch(() => {});
  }, [id]);
  useEffect(load, [load]);

  // if a chosen range now overlaps a booked one, drop it
  useEffect(() => {
    if (l && start && end && l.booked_ranges.some((r) => r.check_in < end && r.check_out > start)) {
      setStart(""); setEnd(""); toast("Those dates are unavailable", "err");
    }
  }, [l, start, end, toast]);

  if (err) return <div className="mx-auto max-w-xl px-5 py-24 text-center"><h1 className="text-2xl font-semibold">{err}</h1><a href="/" className="btn-dark mt-6 inline-block">Back to explore</a></div>;
  if (!l) return <div className="mx-auto max-w-[1120px] px-5 py-8"><div className="skeleton h-8 w-1/2" /><div className="skeleton mt-6 h-[26rem]" /></div>;

  const facts = [`${l.max_guests} guests`, `${l.bedrooms} bedroom${l.bedrooms === 1 ? "" : "s"}`, `${l.beds} bed${l.beds === 1 ? "" : "s"}`, `${l.bathrooms} bath${l.bathrooms === 1 ? "" : "s"}`];
  const nights = start && end ? Math.round((new Date(end).getTime() - new Date(start).getTime()) / 86400000) : 0;

  return (
    <div className="mx-auto max-w-[1120px] px-5 pb-16 pt-6 md:px-10">
      <h1 className="text-[26px] font-semibold leading-tight">{l.title}</h1>
      <div className="mt-2 mb-6 flex flex-wrap items-center justify-between gap-2 text-sm">
        <div className="flex items-center gap-1.5 font-medium">
          <Star size={14} className="fill-ink" />{l.rating ? l.rating.toFixed(2) : "New"} · <a href="#reviews" className="underline">{l.review_count} reviews</a> · <Link href={`/?location=${encodeURIComponent(l.city)}`} className="underline">{l.city}, {l.country}</Link>
        </div>
        <div className="flex items-center gap-4 font-semibold">
          <button className="flex items-center gap-2 underline" onClick={() => { navigator.clipboard?.writeText(window.location.href); toast("Link copied"); }}><Share2 size={16} />Share</button>
          <span className="flex items-center gap-2 underline"><Heart id={l.id} initial={l.is_wishlisted} big />Save</span>
        </div>
      </div>
      <PhotoGallery images={l.images} title={l.title} />

      <div className="mt-8 grid gap-12 lg:grid-cols-[1fr_380px]">
        <div>
          <div className="flex items-center justify-between border-b border-line pb-6">
            <div><h2 className="text-[22px] font-semibold">Entire stay hosted by {l.host.name}</h2><p className="text-ink-soft">{facts.join(" · ")}</p></div>
            <img src={l.host.avatar_url} alt={l.host.name} className="h-14 w-14 rounded-full bg-[#717171]" />
          </div>
          <GuestFavourite rating={l.rating} count={l.review_count} />
          <div className="space-y-6 border-b border-line py-8">
            {l.host.is_superhost && <Perk icon={<Award />} t={`${l.host.name} is a Superhost`} d="Superhosts are experienced, highly rated hosts." />}
            <Perk icon={<DoorOpen />} t="Self check-in" d="Check yourself in with the smart lock." />
            <Perk icon={<MapPin />} t="Great location" d={`Guests love staying in ${l.city}.`} />
          </div>
          <p className="whitespace-pre-line border-b border-line py-8 leading-relaxed">{l.description}</p>
          <section className="border-b border-line py-8">
            <h2 className="mb-5 text-[22px] font-semibold">What this place offers</h2>
            <ul className="grid gap-4 sm:grid-cols-2">{l.amenities.map((a) => <li key={a} className="flex items-center gap-3"><span className="h-2 w-2 rounded-full bg-ink" />{a}</li>)}</ul>
          </section>
          <section className="border-b border-line py-8">
            <h2 className="text-[22px] font-semibold">{nights ? `${nights} night${nights > 1 ? "s" : ""} in ${l.city}` : "Select check-in date"}</h2>
            <p className="mb-6 text-ink-soft">{start && end ? `${fmtShort(start)} – ${fmtShort(end)}` : "Add your travel dates for exact pricing"}</p>
            <Calendar start={start} end={end} blocked={l.booked_ranges} months={2} onChange={(a, b) => { setStart(a); setEnd(b); }} />
          </section>
          <section className="border-b border-line py-8">
            <h2 className="mb-4 text-[22px] font-semibold">Where you'll be</h2>
            <iframe title="Map" loading="lazy" className="h-80 w-full rounded-xl border-0" src={`https://www.openstreetmap.org/export/embed.html?bbox=${l.lng - 0.05}%2C${l.lat - 0.03}%2C${l.lng + 0.05}%2C${l.lat + 0.03}&layer=mapnik&marker=${l.lat}%2C${l.lng}`} />
            <p className="mt-3 font-medium">{l.city}, {l.country}</p>
          </section>
          <div id="reviews"><ReviewSection listingId={l.id} reviews={l.reviews} rating={l.rating} count={l.review_count} canReview={canReview} onAdded={load} /></div>
          <MeetHost l={l} />
          <ThingsToKnow l={l} />
        </div>
        <aside className="hidden lg:block"><div className="sticky top-28"><BookingCard l={l} start={start} end={end} guests={guests} setDates={(a, b) => { setStart(a); setEnd(b); }} setGuests={setGuests} /></div></aside>
      </div>

      {/* mobile reserve bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white p-4 lg:hidden">
        <details className="group">
          <summary className="flex cursor-pointer list-none items-center justify-between">
            <div><span className="text-lg font-semibold">{money(l.price_per_night)}</span> night<div className="text-xs underline">{start && end ? `${fmtShort(start)} – ${fmtShort(end)}` : "Add dates"}</div></div>
            <span className="btn-primary !px-6 !py-3">Reserve</span>
          </summary>
          <div className="mt-4 max-h-[70vh] overflow-y-auto"><BookingCard l={l} start={start} end={end} guests={guests} setDates={(a, b) => { setStart(a); setEnd(b); }} setGuests={setGuests} /></div>
        </details>
      </div>
      <div className="h-20 lg:hidden" />
    </div>
  );
}
const Perk = ({ icon, t, d }: { icon: React.ReactNode; t: string; d: string }) => <div className="flex gap-4"><div className="mt-0.5">{icon}</div><div><div className="font-semibold">{t}</div><div className="text-sm text-ink-soft">{d}</div></div></div>;

export default function Page() { return <Suspense fallback={null}><Detail /></Suspense>; }
