"use client";
import { useState } from "react";
import { Star } from "lucide-react";
import { api } from "@/lib/api";
import type { Review } from "@/lib/types";
import { useApp } from "./Providers";
import { RatingBreakdown } from "./ListingExtras";

export default function ReviewSection({ listingId, reviews, rating, count, canReview, onAdded }: {
  listingId: number; reviews: Review[]; rating: number | null; count: number; canReview: boolean; onAdded: () => void;
}) {
  const { toast } = useApp();
  const [stars, setStars] = useState(5);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async () => {
    setBusy(true);
    try { await api(`/api/listings/${listingId}/reviews`, { method: "POST", json: { rating: stars, comment: text } }); toast("Review posted"); setText(""); onAdded(); }
    catch (e) { toast(e instanceof Error ? e.message : "Couldn't post review", "err"); }
    finally { setBusy(false); }
  };
  return (
    <section className="py-8">
      <h2 className="flex items-center gap-2 text-2xl font-semibold"><Star className="fill-ink" size={22} />{rating ? rating.toFixed(2) : "New"} · {count} review{count === 1 ? "" : "s"}</h2>
      <RatingBreakdown reviews={reviews} rating={rating} listingId={listingId} />
      <div className="mt-8 grid gap-x-16 gap-y-8 md:grid-cols-2">
        {reviews.map((r) => (
          <div key={r.id}>
            <div className="flex items-center gap-3"><img src={r.guest_avatar} alt="" className="h-12 w-12 rounded-full bg-[#717171]" />
              <div><div className="font-semibold">{r.guest_name}</div><div className="text-sm text-ink-soft">{new Date(r.created_at).toLocaleDateString("en-US", { month: "long", year: "numeric" })}</div></div></div>
            <div className="mt-3 flex">{Array.from({ length: 5 }).map((_, i) => <Star key={i} size={12} className={i < r.rating ? "fill-ink" : "text-line"} />)}</div>
            <p className="mt-2">{r.comment}</p>
          </div>
        ))}
        {reviews.length === 0 && <p className="text-ink-soft">No reviews yet. Be the first to stay and share your experience.</p>}
      </div>
      {canReview && (
        <div className="mt-10 max-w-xl rounded-xl border border-line p-5">
          <h3 className="font-semibold">How was your stay?</h3>
          <div className="my-3 flex gap-1">{[1, 2, 3, 4, 5].map((n) => <button key={n} aria-label={`${n} stars`} onClick={() => setStars(n)}><Star size={24} className={n <= stars ? "fill-ink" : "text-line"} /></button>)}</div>
          <textarea className="field" rows={3} placeholder="Share what you loved" value={text} onChange={(e) => setText(e.target.value)} />
          <button className="btn-dark mt-3" disabled={busy || text.trim().length < 3} onClick={submit}>Post review</button>
        </div>
      )}
    </section>
  );
}
