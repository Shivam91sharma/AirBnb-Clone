"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { MapPin, Search } from "lucide-react";
import Calendar from "./Calendar";
import GuestPicker from "./GuestPicker";
import Modal from "./Modal";
import { fmtRange } from "@/lib/dates";
import { qs } from "@/lib/api";

const DESTINATIONS = ["Goa", "Santorini", "Banff", "Kyoto", "Tuscany", "Jaipur", "Maldives", "Phuket"];
// "Suggested destinations" dropdown, as on Airbnb
const SUGGESTED: { name: string; sub: string; tint: string }[] = [
  { name: "Goa", sub: "Popular beach destination", tint: "bg-[#E8F5FF]" },
  { name: "Jaipur", sub: "For its stunning architecture", tint: "bg-[#FFF1E6]" },
  { name: "Manali", sub: "Perfect for a mountain getaway", tint: "bg-[#EAF7EC]" },
  { name: "Udaipur", sub: "Lakeside stays near the palaces", tint: "bg-[#F3ECFF]" },
  { name: "Munnar", sub: "Tea gardens and misty hills", tint: "bg-[#EAF7EC]" },
  { name: "Maldives", sub: "Overwater huts and turquoise water", tint: "bg-[#E8F5FF]" },
  { name: "Santorini", sub: "Sunsets over the caldera", tint: "bg-[#FFF1F3]" },
  { name: "Kyoto", sub: "Temples, gardens and quiet streets", tint: "bg-[#FFF8E1]" },
];
type Seg = "where" | "when" | "who" | null;

function useSearchState() {
  const sp = useSearchParams();
  const [location, setLocation] = useState(sp.get("location") || "");
  const [start, setStart] = useState(sp.get("check_in") || "");
  const [end, setEnd] = useState(sp.get("check_out") || "");
  const [guests, setGuests] = useState(Number(sp.get("guests")) || 0);
  return { location, setLocation, start, setStart, end, setEnd, guests, setGuests, sp };
}

function useGo(s: ReturnType<typeof useSearchState>) {
  const router = useRouter();
  return () => {
    const keep = ["category", "min_price", "max_price", "bedrooms", "sort"].reduce<Record<string, string>>((a, k) => { const v = s.sp.get(k); if (v) a[k] = v; return a; }, {});
    const am = s.sp.getAll("amenities");
    router.push(`/${qs({ ...keep, amenities: am, location: s.location.trim(), check_in: s.end ? s.start : "", check_out: s.end, guests: s.guests || "" })}`);
  };
}

export function useSummary() {
  const sp = useSearchParams();
  const loc = sp.get("location"), ci = sp.get("check_in"), co = sp.get("check_out"), g = sp.get("guests");
  return {
    where: loc || "Anywhere",
    when: ci && co ? fmtRange(ci, co) : "Any week",
    who: g ? `${g} guest${g === "1" ? "" : "s"}` : "Add guests",
    active: !!(loc || ci || g),
  };
}

/** Desktop pill with popovers, as on Airbnb's home page */
export function SearchBar() {
  const s = useSearchState();
  const go = useGo(s);
  const [seg, setSeg] = useState<Seg>(null);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setSeg(null); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);
  const cell = (k: Exclude<Seg, null>) => `relative flex-1 cursor-pointer rounded-full px-6 py-3.5 text-left transition ${seg === k ? "bg-white shadow-pop" : "hover:bg-[#EBEBEB]"}`;
  const label = "text-xs font-semibold";
  const val = "truncate text-sm text-ink-soft";
  const submit = () => { setSeg(null); go(); };
  const typed = s.location.trim().toLowerCase();
  const matches = typed ? SUGGESTED.filter((d) => d.name.toLowerCase().includes(typed)) : [];
  const suggestions = matches.length ? matches : SUGGESTED;

  return (
    <div ref={ref} className="relative mx-auto w-full max-w-[850px]">
      <div className={`flex items-center rounded-full border border-line shadow-search ${seg ? "bg-[#EBEBEB]" : "bg-white"}`}>
        <div className={cell("where")} onClick={() => setSeg("where")}>
          <div className={label}>Where</div>
          <input aria-label="Where" value={s.location} onChange={(e) => s.setLocation(e.target.value)} onFocus={() => setSeg("where")}
            onKeyDown={(e) => e.key === "Enter" && submit()} placeholder="Search destinations" className="w-full bg-transparent text-sm outline-none placeholder:text-ink-soft" />
        </div>
        <Divider />
        <button className={cell("when")} onClick={() => setSeg("when")}><div className={label}>When</div><div className={val}>{s.start && s.end ? fmtRange(s.start, s.end) : "Add dates"}</div></button>
        <Divider />
        <div className={`${cell("who")} flex items-center justify-between !pr-2`} onClick={() => setSeg("who")}>
          <div className="min-w-0"><div className={label}>Who</div><div className={val}>{s.guests ? `${s.guests} guest${s.guests > 1 ? "s" : ""}` : "Add guests"}</div></div>
          <button aria-label="Search" onClick={(e) => { e.stopPropagation(); submit(); }} className="ml-2 flex h-12 items-center gap-2 rounded-full bg-rausch px-4 text-white transition hover:bg-rausch-dark">
            <Search size={18} strokeWidth={2.5} />{seg && <span className="text-base font-semibold">Search</span>}
          </button>
        </div>
      </div>

      {seg === "where" && (
        <div className="pop absolute left-0 top-[calc(100%+12px)] z-40 w-[26rem] rounded-3xl bg-white p-4 shadow-pop">
          <div className="px-3 pb-2 text-sm font-semibold">Suggested destinations</div>
          {suggestions.map((d) => (
            <button key={d.name} onClick={() => { s.setLocation(d.name); setSeg("when"); }} className="flex w-full items-center gap-4 rounded-xl px-3 py-2.5 text-left hover:bg-wash">
              <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl ${d.tint}`}><MapPin size={22} /></span>
              <span><span className="block text-[15px]">{d.name}</span><span className="block text-sm text-ink-soft">{d.sub}</span></span>
            </button>
          ))}
        </div>
      )}
      {seg === "when" && (
        <div className="pop absolute left-1/2 top-[calc(100%+12px)] z-40 -translate-x-1/2 rounded-3xl bg-white p-6 shadow-pop">
          <Calendar start={s.start} end={s.end} months={2} onChange={(a, b) => { s.setStart(a); s.setEnd(b); setSeg(b ? "who" : "when"); }} />
        </div>
      )}
      {seg === "who" && (
        <div className="pop absolute right-0 top-[calc(100%+12px)] z-40 w-80 rounded-3xl bg-white p-6 shadow-pop">
          <GuestPicker value={s.guests || 1} onChange={s.setGuests} />
        </div>
      )}
    </div>
  );
}
const Divider = () => <span className="h-8 w-px bg-line" />;

/** Compact pill (mobile and non-home pages) that opens a stacked search panel */
export function CompactSearch() {
  const sum = useSummary();
  const [open, setOpen] = useState(false);
  return (
    <>
      <button onClick={() => setOpen(true)} aria-label="Start your search"
        className="flex w-full max-w-[22rem] items-center rounded-full border border-line py-2 pl-5 pr-2 text-sm shadow-search transition hover:shadow-card md:w-auto">
        <span className="truncate font-semibold">{sum.where}</span>
        <span className="mx-3 hidden h-6 w-px bg-line sm:block" /><span className="hidden truncate sm:block">{sum.when}</span>
        <span className="mx-3 hidden h-6 w-px bg-line md:block" /><span className="hidden truncate text-ink-soft md:block">{sum.who}</span>
        <span className="ml-auto grid h-8 w-8 shrink-0 place-items-center rounded-full bg-rausch text-white md:ml-3"><Search size={14} strokeWidth={3} /></span>
      </button>
      {open && <SearchModal onClose={() => setOpen(false)} />}
    </>
  );
}

function SearchModal({ onClose }: { onClose: () => void }) {
  const s = useSearchState();
  const go = useGo(s);
  return (
    <Modal title="Search stays" onClose={onClose}
      footer={<>
        <button className="text-base font-semibold underline" onClick={() => { s.setLocation(""); s.setStart(""); s.setEnd(""); s.setGuests(0); }}>Clear all</button>
        <button className="btn-primary flex items-center gap-2 !py-3" onClick={() => { onClose(); go(); }}><Search size={16} />Search</button>
      </>}>
      <label className="mb-1 block text-sm font-semibold">Where to?</label>
      <input className="field mb-3" placeholder="Search destinations" value={s.location} onChange={(e) => s.setLocation(e.target.value)} />
      <div className="mb-5 flex flex-wrap gap-2">{DESTINATIONS.slice(0, 6).map((d) => <button key={d} className="chip" onClick={() => s.setLocation(d)}>{d}</button>)}</div>
      <div className="mb-2 text-sm font-semibold">When</div>
      <div className="mb-5 flex justify-center"><Calendar start={s.start} end={s.end} months={1} onChange={(a, b) => { s.setStart(a); s.setEnd(b); }} /></div>
      <GuestPicker value={s.guests || 1} onChange={s.setGuests} />
    </Modal>
  );
}
