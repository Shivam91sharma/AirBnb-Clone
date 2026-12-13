import Link from "next/link";
import { Globe } from "lucide-react";

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export default function Footer() {
  const cols = [
    ["Support", ["Help Center", "AirCover", "Anti-discrimination", "Disability support", "Cancellation options"]],
    ["Hosting", ["Airbnb your home", "AirCover for Hosts", "Hosting resources", "Community forum", "Hosting responsibly"]],
    ["Airbnb", ["Newsroom", "New features", "Careers", "Investors", "Gift cards"]],
  ] as const;
  return (
    <footer className="mt-16 border-t border-line bg-wash">
      <div className="mx-auto grid max-w-[1760px] gap-8 px-5 py-10 text-sm sm:grid-cols-3 md:px-10 xl:px-20">
        {cols.map(([h, items]) => (
          <div key={h}>
            <div className="mb-3 font-semibold">{h}</div>
            <ul className="space-y-3 text-[#444]">{items.map((i) => <li key={i}><Link href={`/info/${slug(i)}`} className="hover:underline">{i}</Link></li>)}</ul>
          </div>
        ))}
      </div>
      <div className="mx-auto max-w-[1760px] border-t border-line px-5 py-5 text-sm text-ink-soft md:px-10 xl:px-20">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>© 2026 Airbnb clone · <Link href="/info/privacy" className="hover:underline">Privacy</Link> · <Link href="/info/terms" className="hover:underline">Terms</Link> · <Link href="/info/sitemap" className="hover:underline">Sitemap</Link></div>
          <div className="flex items-center gap-5 font-medium text-ink"><span className="flex items-center gap-2"><Globe size={16} />English (IN)</span><span>₹ INR</span></div>
        </div>
        <p className="mt-3 text-xs">Educational clone built for an SDE assignment. Listings, hosts and photos are demo data.</p>
      </div>
    </footer>
  );
}
