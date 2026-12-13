"use client";
import { Award, BadgeCheck, Clock, ShieldCheck, Star } from "lucide-react";
import type { ListingDetailT, Review } from "@/lib/types";
import { useApp } from "./Providers";

/** "Guest favourite" strip: shown for highly rated stays with enough reviews. */
export function GuestFavourite({ rating, count }: { rating: number | null; count: number }) {
  if (!rating || rating < 4.5 || count < 3) return null;
  return (
    <div className="my-8 grid grid-cols-[1fr_auto_auto] items-center overflow-hidden rounded-xl border border-line text-center">
      <div className="flex items-center justify-center gap-3 px-4 py-5 text-left">
        <Award size={36} strokeWidth={1.4} className="shrink-0" />
        <div><div className="text-lg font-semibold leading-tight">Guest favourite</div>
          <div className="hidden text-sm text-ink-soft sm:block">One of the most loved homes on Airbnb, based on ratings, reviews and reliability</div></div>
      </div>
      <div className="border-l border-line px-6 py-4 sm:px-10"><div className="text-[22px] font-semibold leading-none">{rating.toFixed(2)}</div>
        <div className="mt-1 flex justify-center">{[0, 1, 2, 3, 4].map((i) => <Star key={i} size={10} className="fill-ink" />)}</div></div>
      <div className="border-l border-line px-6 py-4 sm:px-10"><div className="text-[22px] font-semibold leading-none">{count}</div>
        <div className="mt-1 text-xs font-medium">Reviews</div></div>
    </div>
  );
}

const CATEGORIES = ["Cleanliness", "Accuracy", "Check-in", "Communication", "Location", "Value"];

/** Overall-rating histogram (computed from real reviews) plus category scores.
 *  Category scores are illustrative: they are derived from the overall rating, because the data model stores one rating per review. */
export function RatingBreakdown({ reviews, rating, listingId }: { reviews: Review[]; rating: number | null; listingId: number }) {
  if (!rating || reviews.length === 0) return null;
  const dist = [5, 4, 3, 2, 1].map((n) => ({ n, c: reviews.filter((r) => r.rating === n).length }));
  const offsets = [0.04, -0.02, 0.06, 0.03, -0.04, -0.08];
  const cats = CATEGORIES.map((name, i) => {
    const shift = offsets[(i + listingId) % offsets.length];
    return { name, v: Math.max(1, Math.min(5, rating + shift)) };
  });
  return (
    <div className="mt-6 grid gap-8 border-b border-line pb-8 md:grid-cols-[170px_repeat(3,1fr)]">
      <div>
        <div className="mb-2 text-sm font-semibold">Overall rating</div>
        {dist.map((d) => (
          <div key={d.n} className="mb-1 flex items-center gap-2 text-xs">
            <span className="w-2">{d.n}</span>
            <div className="h-1 flex-1 rounded bg-line"><div className="h-1 rounded bg-ink" style={{ width: `${(d.c / reviews.length) * 100}%` }} /></div>
          </div>
        ))}
      </div>
      {cats.slice(0, 3).map((_, col) => (
        <div key={col} className="space-y-5">
          {cats.filter((__, i) => i % 3 === col).map((c) => (
            <div key={c.name} className="flex items-center justify-between border-l border-line pl-4 md:border-l md:pl-6">
              <div><div className="text-sm font-semibold">{c.name}</div><div className="text-lg font-semibold">{c.v.toFixed(1)}</div></div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

export function MeetHost({ l }: { l: ListingDetailT }) {
  const { toast } = useApp();
  const yrs = Math.max(1, new Date().getFullYear() - Number(l.host.joined_at?.slice(0, 4) || new Date().getFullYear()));
  return (
    <section className="py-8">
      <h2 className="mb-6 text-[22px] font-semibold">Meet your host</h2>
      <div className="grid gap-6 md:grid-cols-[minmax(0,360px)_1fr]">
        <div className="grid grid-cols-[1fr_auto] items-center gap-4 rounded-3xl bg-white p-6 shadow-card">
          <div className="text-center">
            <img src={l.host.avatar_url} alt={l.host.name} className="mx-auto h-24 w-24 rounded-full bg-[#717171] object-cover" />
            <div className="mt-3 text-2xl font-bold">{l.host.name}</div>
            <div className="flex items-center justify-center gap-1 text-sm">{l.host.is_superhost ? <><BadgeCheck size={14} className="text-rausch" />Superhost</> : "Host"}</div>
          </div>
          <div className="space-y-3 border-l border-line pl-5 text-sm">
            <div><div className="text-lg font-bold">{l.review_count}</div><div className="text-xs">Reviews</div></div>
            <div><div className="flex items-center gap-1 text-lg font-bold">{l.rating ? l.rating.toFixed(2) : "New"}<Star size={11} className="fill-ink" /></div><div className="text-xs">Rating</div></div>
            <div><div className="text-lg font-bold">{yrs}</div><div className="text-xs">Year{yrs > 1 ? "s" : ""} hosting</div></div>
          </div>
        </div>
        <div>
          {l.host.is_superhost && (<>
            <h3 className="font-semibold">{l.host.name} is a Superhost</h3>
            <p className="mt-1 max-w-md text-ink-soft">Superhosts are experienced, highly rated hosts who are committed to providing great stays for guests.</p>
          </>)}
          <h3 className="mt-6 font-semibold">Host details</h3>
          <p className="mt-1 text-ink-soft">Response rate: 100%<br />Responds within an hour</p>
          <button className="btn-dark mt-5" onClick={() => toast("Messaging isn't part of this demo")}>Message host</button>
          <p className="mt-6 flex max-w-md items-start gap-2 border-t border-line pt-4 text-xs text-ink-soft"><ShieldCheck size={16} className="shrink-0" />To protect your payment, always book and communicate through this app.</p>
        </div>
      </div>
    </section>
  );
}

export function ThingsToKnow({ l }: { l: ListingDetailT }) {
  const col = "space-y-3 text-sm";
  const h = "mb-4 text-base font-semibold";
  return (
    <section className="border-t border-line py-8">
      <h2 className="mb-6 text-[22px] font-semibold">Things to know</h2>
      <div className="grid gap-8 md:grid-cols-3">
        <div className={col}><h3 className={h}>House rules</h3>
          <p className="flex items-center gap-2"><Clock size={16} />Check-in after 3:00 pm</p>
          <p className="flex items-center gap-2"><Clock size={16} />Checkout before 11:00 am</p>
          <p>{l.max_guests} guest{l.max_guests > 1 ? "s" : ""} maximum</p>
          <p>No parties or events</p>
        </div>
        <div className={col}><h3 className={h}>Safety &amp; property</h3>
          <p>Smoke alarm installed</p>
          <p>Carbon monoxide alarm installed</p>
          <p>First-aid kit on site</p>
        </div>
        <div className={col}><h3 className={h}>Cancellation policy</h3>
          <p>Cancel any time before check-in and your dates open up for other guests again.</p>
          <p>Past or ongoing stays can&apos;t be cancelled.</p>
        </div>
      </div>
    </section>
  );
}
