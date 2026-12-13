"use client";
import { useState } from "react";
import { Heart as HeartIcon } from "lucide-react";
import { api } from "@/lib/api";
import { useApp } from "./Providers";

export default function Heart({ id, initial, className = "", big }: { id: number; initial: boolean; className?: string; big?: boolean }) {
  const [on, setOn] = useState(initial);
  const { toast } = useApp();
  const click = async (e: React.MouseEvent) => {
    e.preventDefault(); e.stopPropagation();
    const next = !on;
    setOn(next); // optimistic
    try {
      await api(`/api/wishlist/${id}/toggle`, { method: "POST" });
      toast(next ? "Saved to wishlist" : "Removed from wishlist");
    } catch { setOn(!next); toast("Couldn't update your wishlist", "err"); }
  };
  return (
    <button onClick={click} aria-label={on ? "Remove from wishlist" : "Save to wishlist"} aria-pressed={on} className={`transition active:scale-90 ${className}`}>
      <HeartIcon size={big ? 20 : 24} strokeWidth={2} className={on ? "fill-rausch text-rausch" : "fill-black/50 text-white drop-shadow"} style={big ? { fill: on ? undefined : "transparent", color: on ? undefined : "#222" } : undefined} />
    </button>
  );
}
