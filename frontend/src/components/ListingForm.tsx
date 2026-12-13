"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, X } from "lucide-react";
import { api } from "@/lib/api";
import type { ListingDetailT } from "@/lib/types";
import { useApp } from "./Providers";

const CATEGORIES = ["Trending", "Beachfront", "Cabins", "Amazing views", "Countryside", "Tiny homes", "Design", "Lakefront", "Islands"];
const AMENITIES = ["Wifi", "Kitchen", "Free parking", "Air conditioning", "Pool", "Hot tub", "Washer", "TV", "Workspace", "Beach access", "Fireplace", "Gym", "BBQ grill", "Pets allowed", "Lake access"];

export default function ListingForm({ initial }: { initial?: ListingDetailT }) {
  const router = useRouter();
  const { toast } = useApp();
  const [busy, setBusy] = useState(false);
  const [f, setF] = useState({
    title: initial?.title ?? "", description: initial?.description ?? "", city: initial?.city ?? "", country: initial?.country ?? "",
    category: initial?.category ?? "Trending", price_per_night: String(initial?.price_per_night ?? ""), cleaning_fee: String(initial?.cleaning_fee ?? "0"),
    max_guests: String(initial?.max_guests ?? 2), bedrooms: String(initial?.bedrooms ?? 1), beds: String(initial?.beds ?? 1), bathrooms: String(initial?.bathrooms ?? 1),
    lat: String(initial?.lat ?? 0), lng: String(initial?.lng ?? 0),
  });
  const [images, setImages] = useState<string[]>(initial?.images?.length ? initial.images : [""]);
  const [amenities, setAmenities] = useState<string[]>(initial?.amenities ?? ["Wifi"]);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const urls = images.map((u) => u.trim()).filter(Boolean);
    if (!urls.length) { toast("Add at least one photo URL", "err"); return; }
    setBusy(true);
    const body = { ...f, price_per_night: Number(f.price_per_night), cleaning_fee: Number(f.cleaning_fee), max_guests: Number(f.max_guests),
      bedrooms: Number(f.bedrooms), beds: Number(f.beds), bathrooms: Number(f.bathrooms), lat: Number(f.lat), lng: Number(f.lng), image_urls: urls, amenities };
    try {
      await api(initial ? `/api/host/listings/${initial.id}` : "/api/host/listings", { method: initial ? "PUT" : "POST", json: body });
      toast(initial ? "Listing updated" : "Listing created");
      router.push("/host");
    } catch (err) { toast(err instanceof Error ? err.message : "Couldn't save", "err"); }
    finally { setBusy(false); }
  };

  const L = ({ t, children }: { t: string; children: React.ReactNode }) => <label className="block"><span className="mb-1 block text-sm font-semibold">{t}</span>{children}</label>;

  return (
    <form onSubmit={submit} className="mx-auto max-w-2xl space-y-6 px-5 py-10">
      <h1 className="text-[32px] font-semibold">{initial ? "Edit your listing" : "Create a listing"}</h1>
      <L t="Title"><input required minLength={5} className="field" placeholder="Cosy cabin by the lake" value={f.title} onChange={set("title")} /></L>
      <L t="Description"><textarea required minLength={20} rows={5} className="field" placeholder="Tell guests what makes your place special (at least 20 characters)" value={f.description} onChange={set("description")} /></L>
      <div className="grid gap-4 sm:grid-cols-2">
        <L t="City"><input required className="field" value={f.city} onChange={set("city")} /></L>
        <L t="Country"><input required className="field" value={f.country} onChange={set("country")} /></L>
        <L t="Category"><select className="field" value={f.category} onChange={set("category")}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></L>
        <L t="Price per night (₹)"><input required type="number" min={1} className="field" value={f.price_per_night} onChange={set("price_per_night")} /></L>
        <L t="Cleaning fee (₹)"><input type="number" min={0} className="field" value={f.cleaning_fee} onChange={set("cleaning_fee")} /></L>
        <L t="Max guests"><input type="number" min={1} max={20} className="field" value={f.max_guests} onChange={set("max_guests")} /></L>
        <L t="Bedrooms"><input type="number" min={0} className="field" value={f.bedrooms} onChange={set("bedrooms")} /></L>
        <L t="Beds"><input type="number" min={1} className="field" value={f.beds} onChange={set("beds")} /></L>
        <L t="Bathrooms"><input type="number" min={1} className="field" value={f.bathrooms} onChange={set("bathrooms")} /></L>
      </div>
      <div>
        <span className="mb-2 block text-sm font-semibold">Photos (image URLs)</span>
        <div className="space-y-2">
          {images.map((u, i) => (
            <div key={i} className="flex gap-2">
              <input className="field" placeholder="https://…/photo.jpg" value={u} onChange={(e) => setImages(images.map((x, k) => (k === i ? e.target.value : x)))} />
              {u && <img src={u} alt="" className="h-12 w-16 rounded object-cover" onError={(e) => ((e.target as HTMLImageElement).style.opacity = "0.2")} />}
              {images.length > 1 && <button type="button" aria-label="Remove photo" onClick={() => setImages(images.filter((_, k) => k !== i))} className="grid h-12 w-12 shrink-0 place-items-center rounded-lg border border-line hover:bg-wash"><X size={16} /></button>}
            </div>
          ))}
        </div>
        {images.length < 10 && <button type="button" className="mt-2 flex items-center gap-1 text-sm font-semibold underline" onClick={() => setImages([...images, ""])}><Plus size={14} />Add another photo</button>}
      </div>
      <div>
        <span className="mb-2 block text-sm font-semibold">Amenities</span>
        <div className="flex flex-wrap gap-2">{AMENITIES.map((a) => { const on = amenities.includes(a); return <button type="button" key={a} aria-pressed={on} onClick={() => setAmenities(on ? amenities.filter((x) => x !== a) : [...amenities, a])} className={`chip ${on ? "!border-ink bg-wash font-semibold" : ""}`}>{a}</button>; })}</div>
      </div>
      <div className="flex gap-3 pt-2"><button className="btn-primary" disabled={busy}>{busy ? "Saving…" : initial ? "Save changes" : "Publish listing"}</button><button type="button" className="btn-ghost" onClick={() => router.push("/host")}>Cancel</button></div>
    </form>
  );
}
