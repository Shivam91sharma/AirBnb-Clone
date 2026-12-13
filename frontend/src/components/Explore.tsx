"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { SearchX } from "lucide-react";
import CategoryBar from "./CategoryBar";
import FiltersModal, { FilterState } from "./FiltersModal";
import ListingCard, { CardSkeleton } from "./ListingCard";
import { api, qs } from "@/lib/api";
import type { Filters, ListingCardT, Page } from "@/lib/types";

const PAGE_SIZE = 12;

export default function Explore() {
  const sp = useSearchParams();
  const router = useRouter();
  const [meta, setMeta] = useState<Filters | null>(null);
  const [items, setItems] = useState<ListingCardT[]>([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const sentinel = useRef<HTMLDivElement>(null);

  const category = sp.get("category") || "";
  const filters: FilterState = useMemo(() => ({
    min_price: sp.get("min_price") || "", max_price: sp.get("max_price") || "", bedrooms: sp.get("bedrooms") || "",
    amenities: sp.getAll("amenities"), sort: sp.get("sort") || "recommended",
  }), [sp]);
  const base = useMemo(() => ({
    location: sp.get("location") || "", check_in: sp.get("check_in") || "", check_out: sp.get("check_out") || "",
    guests: sp.get("guests") || "", category,
  }), [sp, category]);
  const key = sp.toString();
  const cardQuery = qs({ check_in: base.check_in, check_out: base.check_out, guests: base.guests });
  const filterCount = (filters.min_price || filters.max_price ? 1 : 0) + (filters.bedrooms ? 1 : 0) + filters.amenities.length + (filters.sort !== "recommended" ? 1 : 0);

  useEffect(() => { api<Filters>("/api/listings/meta/filters").then(setMeta).catch(() => {}); }, []);

  const fetchPage = useCallback(async (p: number, replace: boolean) => {
    setLoading(true); setError("");
    try {
      const res = await api<Page>(`/api/listings${qs({ ...base, ...filters, page: p, page_size: PAGE_SIZE })}`);
      setItems((prev) => (replace ? res.items : [...prev, ...res.items]));
      setPage(res.page); setPages(res.pages); setTotal(res.total);
    } catch (e) { setError(e instanceof Error ? e.message : "Couldn't load stays"); }
    finally { setLoading(false); }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  useEffect(() => { setItems([]); fetchPage(1, true); }, [fetchPage]);

  // infinite scroll
  useEffect(() => {
    const el = sentinel.current;
    if (!el) return;
    const io = new IntersectionObserver((e) => { if (e[0].isIntersecting && !loading && page < pages) fetchPage(page + 1, false); }, { rootMargin: "600px" });
    io.observe(el);
    return () => io.disconnect();
  }, [loading, page, pages, fetchPage]);

  const push = (patch: Record<string, string | string[]>) => {
    const next = new URLSearchParams(sp.toString());
    Object.entries(patch).forEach(([k, v]) => {
      next.delete(k);
      (Array.isArray(v) ? v : v ? [v] : []).forEach((x) => next.append(k, x));
    });
    router.push(`/?${next.toString()}`, { scroll: false });
  };

  const searching = !!(base.location || base.check_in || base.guests);

  return (
    <>
      {meta && <CategoryBar categories={meta.categories} active={category} onPick={(c) => push({ category: c })} onFilters={() => setShowFilters(true)} filterCount={filterCount} />}
      <div className="mx-auto max-w-[1760px] px-5 pb-10 pt-6 md:px-10 xl:px-20">
        {(searching || filterCount > 0 || category) && !loading && !error && (
          <p className="mb-5 text-sm font-medium">{total} stay{total === 1 ? "" : "s"}{base.location ? ` in “${base.location}”` : ""}{category ? ` · ${category}` : ""}</p>
        )}
        {error && <div className="rounded-xl border border-rausch/30 bg-rausch-soft p-6 text-center"><p className="font-semibold">{error}</p><p className="mt-1 text-sm text-ink-soft">Check that the backend is running and NEXT_PUBLIC_API_URL is correct.</p><button className="btn-dark mt-4" onClick={() => fetchPage(1, true)}>Try again</button></div>}
        {!loading && !error && items.length === 0 && (
          <div className="grid place-items-center py-24 text-center">
            <SearchX size={48} strokeWidth={1.2} className="text-ink-soft" />
            <h2 className="mt-4 text-2xl font-semibold">No exact matches</h2>
            <p className="mt-1 text-ink-soft">Try changing your dates, removing some filters or searching a different place.</p>
            <button className="btn-dark mt-6" onClick={() => router.push("/")}>Clear everything</button>
          </div>
        )}
        <div className="grid grid-cols-1 gap-x-6 gap-y-10 min-[550px]:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
          {items.map((l) => <ListingCard key={l.id} l={l} query={cardQuery} />)}
          {loading && Array.from({ length: 8 }).map((_, i) => <CardSkeleton key={i} />)}
        </div>
        <div ref={sentinel} className="h-10" />
        {!loading && page < pages && <div className="text-center"><button className="btn-dark" onClick={() => fetchPage(page + 1, false)}>Show more</button></div>}
        {!loading && items.length > 0 && page >= pages && <p className="mt-6 text-center text-sm text-ink-soft">That's all {total} stays</p>}
      </div>
      {showFilters && meta && <FiltersModal meta={meta} value={filters} base={base} onClose={() => setShowFilters(false)} onApply={(f) => { setShowFilters(false); push({ min_price: f.min_price, max_price: f.max_price, bedrooms: f.bedrooms, amenities: f.amenities, sort: f.sort === "recommended" ? "" : f.sort }); }} />}
    </>
  );
}
