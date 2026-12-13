"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import ListingForm from "@/components/ListingForm";
import { api } from "@/lib/api";
import type { ListingDetailT } from "@/lib/types";

export default function Edit() {
  const { id } = useParams<{ id: string }>();
  const [l, setL] = useState<ListingDetailT | null>(null);
  useEffect(() => { api<ListingDetailT>(`/api/listings/${id}`).then(setL).catch(() => {}); }, [id]);
  if (!l) return <div className="mx-auto max-w-2xl px-5 py-10"><div className="skeleton h-96" /></div>;
  return <ListingForm initial={l} />;
}
