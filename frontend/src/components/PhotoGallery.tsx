"use client";
import { useState } from "react";
import { ChevronLeft, ChevronRight, Grid2x2 } from "lucide-react";
import Modal from "./Modal";
import { onImgError } from "@/lib/img";

export default function PhotoGallery({ images, title }: { images: string[]; title: string }) {
  const [open, setOpen] = useState(false);
  const [idx, setIdx] = useState(0);
  const show = (i: number) => { setIdx(i); setOpen(true); };
  const cls = "h-full w-full cursor-pointer object-cover transition hover:brightness-90";
  return (
    <>
      <div className="relative hidden h-[26rem] grid-cols-4 grid-rows-2 gap-2 overflow-hidden rounded-xl md:grid">
        <button className="col-span-2 row-span-2" onClick={() => show(0)}><img onError={onImgError} src={images[0]} alt={title} className={cls} /></button>
        {images.slice(1, 5).map((u, i) => <button key={u} onClick={() => show(i + 1)}><img onError={onImgError} src={u} alt={`${title} photo ${i + 2}`} className={cls} /></button>)}
        <button onClick={() => show(0)} className="absolute bottom-4 right-4 flex items-center gap-2 rounded-lg border border-ink bg-white px-4 py-1.5 text-sm font-semibold hover:bg-wash"><Grid2x2 size={14} />Show all photos</button>
      </div>
      <button className="block w-full overflow-hidden rounded-xl md:hidden" onClick={() => show(0)}>
        <img onError={onImgError} src={images[0]} alt={title} className="aspect-[4/3] w-full object-cover" />
        <span className="sr-only">Show all photos</span>
      </button>
      {open && (
        <Modal title={`${idx + 1} / ${images.length}`} onClose={() => setOpen(false)} wide>
          <div className="relative">
            <img onError={onImgError} src={images[idx]} alt={`${title} photo ${idx + 1}`} className="max-h-[60vh] w-full rounded-lg object-contain" />
            <button aria-label="Previous photo" onClick={() => setIdx((idx - 1 + images.length) % images.length)} className="absolute left-2 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white shadow"><ChevronLeft /></button>
            <button aria-label="Next photo" onClick={() => setIdx((idx + 1) % images.length)} className="absolute right-2 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white shadow"><ChevronRight /></button>
          </div>
          <div className="mt-4 flex gap-2 overflow-x-auto">{images.map((u, i) => <button key={u} onClick={() => setIdx(i)} className={`h-16 w-24 shrink-0 overflow-hidden rounded-lg ${i === idx ? "ring-2 ring-ink" : "opacity-70"}`}><img onError={onImgError} src={u} alt="" className="h-full w-full object-cover" /></button>)}</div>
        </Modal>
      )}
    </>
  );
}
