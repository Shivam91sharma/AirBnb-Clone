"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Globe, Menu } from "lucide-react";
import Modal from "./Modal";
import { useApp } from "./Providers";

export default function UserMenu() {
  const { user, users, switchUser } = useApp();
  const [open, setOpen] = useState(false);
  const [lang, setLang] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);
  const item = "block w-full px-4 py-3 text-left text-sm hover:bg-wash";
  const close = () => setOpen(false);

  return (
    <div className="flex items-center gap-1" ref={ref}>
      <Link href="/host" className="hidden rounded-full px-4 py-3 text-sm font-medium hover:bg-wash lg:block">Become a host</Link>
      <button aria-label="Language and currency" onClick={() => setLang(true)} className="hidden h-10 w-10 place-items-center rounded-full hover:bg-wash sm:grid"><Globe size={16} /></button>
      <div className="relative">
        <button onClick={() => setOpen(!open)} aria-haspopup="menu" aria-expanded={open}
          className="flex items-center gap-3 rounded-full border border-line py-1.5 pl-3.5 pr-1.5 transition hover:shadow-card">
          <Menu size={16} />
          {user ? <img src={user.avatar_url} alt="" className="h-8 w-8 rounded-full bg-[#717171] object-cover" /> : <span className="h-8 w-8 rounded-full bg-[#717171]" />}
        </button>
        {open && (
          <div role="menu" className="pop absolute right-0 top-[calc(100%+8px)] z-50 w-72 overflow-hidden rounded-xl bg-white py-2 shadow-pop">
            {user && <div className="px-4 py-3 text-sm"><div className="font-semibold">{user.name}</div><div className="text-ink-soft capitalize">{user.role}{user.is_superhost ? " · Superhost" : ""}</div></div>}
            <div className="my-1 h-px bg-line" />
            <Link href="/trips" onClick={close} className={item}>Trips</Link>
            <Link href="/wishlist" onClick={close} className={item}>Wishlists</Link>
            {user?.role === "host" && <><Link href="/host" onClick={close} className={item}>Host dashboard</Link><Link href="/host/new" onClick={close} className={item}>Create a listing</Link></>}
            <div className="my-1 h-px bg-line" />
            <Link href="/info/help-center" onClick={close} className={item}>Help Center</Link>
            <Link href="/info/messages" onClick={close} className={item}>Messages</Link>
            <div className="my-1 h-px bg-line" />
            <div className="px-4 pb-1 pt-2 text-xs font-semibold text-ink-soft">Switch demo account</div>
            {users.map((u) => (
              <button key={u.id} onClick={() => switchUser(u.id)} className={`${item} flex items-center gap-3 ${u.id === user?.id ? "bg-wash font-semibold" : ""}`}>
                <img src={u.avatar_url} alt="" className="h-6 w-6 rounded-full bg-[#717171]" />
                <span className="flex-1 truncate">{u.name}</span><span className="text-xs text-ink-soft">{u.role}</span>
              </button>
            ))}
          </div>
        )}
      </div>
      {lang && (
        <Modal title="Language and region" onClose={() => setLang(false)}>
          <div className="space-y-3">
            <div className="flex items-center justify-between rounded-xl border-2 border-ink p-4"><div><div className="font-semibold">English (India)</div><div className="text-sm text-ink-soft">India</div></div><span className="text-sm font-semibold">Selected</span></div>
            <div className="flex items-center justify-between rounded-xl border border-line p-4"><div><div className="font-semibold">₹ Indian rupee</div><div className="text-sm text-ink-soft">INR</div></div><span className="text-sm font-semibold">Selected</span></div>
            <p className="text-sm text-ink-soft">More languages and currencies are coming soon. This demo is in English with prices in rupees.</p>
          </div>
        </Modal>
      )}
    </div>
  );
}
