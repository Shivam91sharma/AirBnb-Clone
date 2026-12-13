import Link from "next/link";
import { Sparkles } from "lucide-react";

const TITLES: Record<string, string> = {
  experiences: "Experiences", services: "Services", "help-center": "Help Center", aircover: "AirCover",
  "anti-discrimination": "Anti-discrimination", "disability-support": "Disability support", "cancellation-options": "Cancellation options",
  "airbnb-your-home": "Airbnb your home", "aircover-for-hosts": "AirCover for Hosts", "hosting-resources": "Hosting resources",
  "community-forum": "Community forum", "hosting-responsibly": "Hosting responsibly", newsroom: "Newsroom", "new-features": "New features",
  careers: "Careers", investors: "Investors", "gift-cards": "Gift cards", privacy: "Privacy", terms: "Terms", sitemap: "Sitemap",
  messages: "Messages", "account": "Account",
};

/** Placeholder pages for sections the assignment marks as "Coming soon" (messaging, help, experiences...). */
export default function InfoPage({ params }: { params: { slug: string } }) {
  const title = TITLES[params.slug] || params.slug.replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase());
  return (
    <div className="mx-auto max-w-xl px-5 py-24 text-center">
      <Sparkles size={44} strokeWidth={1.3} className="mx-auto text-rausch" />
      <h1 className="mt-5 text-[32px] font-semibold">{title}</h1>
      <p className="mt-2 text-lg font-medium">Coming soon</p>
      <p className="mt-2 text-ink-soft">This section isn&apos;t part of the demo yet. Stays, booking, trips, wishlists and hosting are fully working.</p>
      <div className="mt-8 flex justify-center gap-3">
        <Link href="/" className="btn-primary">Explore stays</Link>
        <Link href="/trips" className="btn-ghost">My trips</Link>
      </div>
    </div>
  );
}
