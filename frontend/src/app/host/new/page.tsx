"use client";
import ListingForm from "@/components/ListingForm";
import { useApp } from "@/components/Providers";
import Link from "next/link";

export default function New() {
  const { user, ready } = useApp();
  if (ready && user?.role !== "host") return <div className="py-24 text-center"><p>Only hosts can create listings.</p><Link href="/host" className="btn-dark mt-4 inline-block">Become a host</Link></div>;
  return <ListingForm />;
}
