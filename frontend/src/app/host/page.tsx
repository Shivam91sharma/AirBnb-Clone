"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { api } from "@/lib/api";
import { fmtShort, money, money2 } from "@/lib/dates";
import type { HostListing } from "@/lib/types";
import { useApp } from "@/components/Providers";

export default function HostDashboard() {
  const { user, ready, users, switchUser, toast } = useApp();
  const [rows, setRows] = useState<HostListing[] | null>(null);
  const load = useCallback(() => { api<HostListing[]>("/api/host/listings").then(setRows).catch(() => setRows([])); }, []);
  useEffect(() => { if (ready && user?.role === "host") load(); }, [ready, user, load]);

  const remove = async (l: HostListing) => {
    if (!window.confirm(`Delete “${l.title}”? Its bookings and reviews will be removed too.`)) return;
    try { await api(`/api/host/listings/${l.id}`, { method: "DELETE" }); toast("Listing deleted"); load(); }
    catch (e) { toast(e instanceof Error ? e.message : "Couldn't delete", "err"); }
  };

  if (ready && user?.role !== "host") {
    const host = users.find((u) => u.role === "host");
    return (
      <div className="mx-auto max-w-lg px-5 py-24 text-center">
        <h1 className="text-3xl font-semibold">Become a host</h1>
        <p className="mt-2 text-ink-soft">You're signed in as a guest. Switch to a demo host account to create and manage listings.</p>
        {host && <button className="btn-primary mt-6" onClick={() => switchUser(host.id)}>Switch to {host.name}</button>}
      </div>
    );
  }

  const totalEarn = (rows || []).reduce((s, r) => s + r.earnings, 0);
  const upcoming = (rows || []).reduce((s, r) => s + r.bookings.filter((b) => b.status === "confirmed").length, 0);

  return (
    <div className="mx-auto max-w-[1120px] px-5 py-10 md:px-10">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div><h1 className="text-[32px] font-semibold">Welcome back, {user?.name.split(" ")[0]}</h1><p className="text-ink-soft">Your listings and reservations</p></div>
        <Link href="/host/new" className="btn-dark flex items-center gap-2"><Plus size={18} />Create listing</Link>
      </div>
      <div className="mb-10 grid gap-4 sm:grid-cols-3">
        {[["Listings", String(rows?.length ?? "–")], ["Reservations", String(upcoming)], ["Earnings", money(totalEarn)]].map(([k, v]) => (
          <div key={k} className="rounded-xl border border-line p-5"><div className="text-sm text-ink-soft">{k}</div><div className="text-3xl font-semibold">{v}</div></div>
        ))}
      </div>
      {rows === null && <div className="skeleton h-40" />}
      {rows?.length === 0 && <div className="py-12 text-center"><h2 className="text-2xl font-semibold">No listings yet</h2><p className="mt-1 text-ink-soft">Create your first listing to start hosting.</p></div>}
      <div className="space-y-6">
        {rows?.map((l) => (
          <div key={l.id} className="overflow-hidden rounded-xl border border-line">
            <div className="flex flex-col gap-4 p-4 sm:flex-row">
              <img src={l.images[0]} alt="" className="h-32 w-full rounded-lg object-cover sm:w-48" />
              <div className="flex-1">
                <Link href={`/listings/${l.id}`} className="text-lg font-semibold hover:underline">{l.title}</Link>
                <div className="text-ink-soft">{l.city}, {l.country} · {l.category} · {money(l.price_per_night)}/night</div>
                <div className="mt-1 text-sm">★ {l.rating ? l.rating.toFixed(2) : "New"} ({l.review_count}) · Earned {money2(l.earnings)}</div>
              </div>
              <div className="flex gap-2 sm:flex-col">
                <Link href={`/host/${l.id}`} className="btn-ghost flex items-center gap-2 !px-4 !py-2 text-sm"><Pencil size={14} />Edit</Link>
                <button onClick={() => remove(l)} className="btn-ghost flex items-center gap-2 !px-4 !py-2 text-sm text-rausch-dark"><Trash2 size={14} />Delete</button>
              </div>
            </div>
            <div className="border-t border-line bg-wash px-4 py-3">
              <div className="mb-2 text-sm font-semibold">Reservations ({l.bookings.length})</div>
              {l.bookings.length === 0 ? <p className="text-sm text-ink-soft">No reservations yet.</p> : (
                <div className="overflow-x-auto"><table className="w-full min-w-[480px] text-left text-sm">
                  <thead className="text-ink-soft"><tr><th className="py-1 font-medium">Guest</th><th className="font-medium">Dates</th><th className="font-medium">Guests</th><th className="font-medium">Total</th><th className="font-medium">Status</th></tr></thead>
                  <tbody>{l.bookings.map((b) => <tr key={b.id} className="border-t border-line"><td className="py-2">{b.guest_name}</td><td>{fmtShort(b.check_in)} – {fmtShort(b.check_out)}</td><td>{b.guests}</td><td>{money2(b.total)}</td><td className={b.status === "cancelled" ? "text-ink-soft" : "text-green-700"}>{b.status}</td></tr>)}</tbody>
                </table></div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
