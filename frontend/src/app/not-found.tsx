import Link from "next/link";
export default function NotFound() {
  return <div className="mx-auto max-w-xl px-5 py-24 text-center"><h1 className="text-4xl font-semibold">Oops! Page not found</h1><p className="mt-2 text-ink-soft">We can't seem to find the page you're looking for.</p><Link href="/" className="btn-dark mt-6 inline-block">Go to explore</Link></div>;
}
