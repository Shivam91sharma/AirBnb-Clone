"use client";
import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SearchBar, CompactSearch } from "./SearchBar";
import UserMenu from "./UserMenu";

function Logo() {
  return (
    <Link href="/" className="flex items-center gap-1 text-rausch" aria-label="Airbnb home">
      <svg viewBox="0 0 32 32" width="32" height="32" fill="currentColor" aria-hidden><path d="M16 1c2.008 0 3.463.963 4.751 3.269l.533 1.025c1.954 3.83 6.114 12.54 7.1 14.836l.145.353c.667 1.591.91 2.472.96 3.396l.01.415.001.228c0 4.062-2.877 6.478-6.357 6.478-2.224 0-4.556-1.258-6.709-3.386l-.257-.26-.172-.179h-.011l-.176.185c-2.044 2.1-4.267 3.42-6.414 3.615l-.28.019-.267.006C5.377 31 2.5 28.584 2.5 24.522l.005-.469c.026-.928.23-1.768.83-3.244l.216-.524c.966-2.298 6.083-12.989 7.707-16.034C12.537 1.963 13.992 1 16 1zm0 2c-1.239 0-2.053.539-2.987 2.21l-.523 1.008c-1.926 3.776-6.06 12.43-7.031 14.692l-.345.836c-.427 1.071-.573 1.655-.605 2.24l-.009.33v.206C4.5 27.4 6.4 29 8.8 29c1.8 0 3.9-1.4 6.2-3.9l.1-.1-.4-.5c-1.2-1.6-2-3.2-2.3-4.6-.4-2 .2-3.6 1.5-4.6.7-.6 1.6-.9 2.6-.9 1 0 1.9.3 2.6.9 1.3 1 1.9 2.6 1.5 4.6-.3 1.4-1.1 3-2.3 4.6l-.4.5.1.1c2.3 2.5 4.4 3.9 6.2 3.9 2.4 0 4.3-1.6 4.3-4.5l-.005-.37c-.03-.585-.177-1.169-.604-2.24l-.345-.836c-.97-2.262-5.105-10.916-7.03-14.692l-.524-1.008C18.053 3.539 17.239 3 16 3z" /></svg>
      <span className="hidden text-2xl font-bold tracking-tight lg:block">airbnb</span>
    </Link>
  );
}

export default function Header() {
  const home = usePathname() === "/";
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-white">
      <div className="mx-auto flex max-w-[1760px] items-center justify-between gap-4 px-5 py-4 md:px-10 xl:px-20">
        <div className="md:w-48"><Logo /></div>
        <div className={`flex flex-1 justify-center ${home ? "md:hidden" : ""}`}>
          <Suspense fallback={<div className="h-12" />}><CompactSearch /></Suspense>
        </div>
        {home && <div className="hidden flex-1 justify-center md:flex"><nav className="flex items-center gap-2 text-base"><Link href="/" className="border-b-2 border-ink px-3 py-2 font-semibold">Stays</Link><Link href="/info/experiences" className="px-3 py-2 text-ink-soft hover:text-ink">Experiences</Link><Link href="/info/services" className="px-3 py-2 text-ink-soft hover:text-ink">Services</Link></nav></div>}
        <div className="flex justify-end md:w-auto lg:w-auto"><UserMenu /></div>
      </div>
      {home && (
        <div className="hidden border-t border-transparent px-10 pb-5 md:block">
          <Suspense fallback={<div className="h-16" />}><SearchBar /></Suspense>
        </div>
      )}
    </header>
  );
}
