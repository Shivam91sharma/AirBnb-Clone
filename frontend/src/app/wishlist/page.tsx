"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import ListingCard from "@/components/ListingCard";
import { api } from "@/lib/api";
import type { ListingCardT } from "@/lib/types";
import { useApp } from "@/components/Providers";

export default function Wishlist() {
  const { ready } = useApp();
  const [items, setItems] = useState<ListingCardT[] | null>(null);
  useEffect(() => { if (ready) api<ListingCardT[]>("/api/wishlist").then(setItems).catch(() => setItems([])); }, [ready]);
  return (
    <div className="mx-auto max-w-[1760px] px-5 py-10 md:px-10 xl:px-20">
      <h1 className="mb-8 text-[32px] font-semibold">Wishlists</h1>
      {items === null && <div className="skeleton h-64 w-64" />}
      {items?.length === 0 && <div className="py-16 text-center"><Heart size={48} strokeWidth={1.2} className="mx-auto text-ink-soft" /><h2 className="mt-4 text-2xl font-semibold">Create your first wishlist</h2><p className="mt-1 text-ink-soft">As you search, tap the heart icon to save your favourite places.</p><Link href="/" className="btn-dark mt-6 inline-block">Start exploring</Link></div>}
      <div className="grid grid-cols-1 gap-x-6 gap-y-10 min-[550px]:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">{items?.map((l) => <ListingCard key={l.id} l={l} />)}</div>
    </div>
  );
}
