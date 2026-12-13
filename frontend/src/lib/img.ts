import type { SyntheticEvent } from "react";

/** If a listing photo fails to load, swap in a neutral placeholder once so the grid never shows a broken image. */
export function onImgError(e: SyntheticEvent<HTMLImageElement>) {
  const el = e.currentTarget;
  if (el.dataset.fallback) return;
  el.dataset.fallback = "1";
  let h = 0;
  for (const c of el.src) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  el.src = `https://picsum.photos/seed/fb${h}/1200/800`;
}
