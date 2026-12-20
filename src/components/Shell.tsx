"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Grain } from "./Grain";

const NAV = [
  { href: "/app", label: "Today" },
  { href: "/app/quest", label: "Quest" },
  { href: "/app/library", label: "Library" },
  { href: "/app/oracle", label: "Oracle" },
  { href: "/app/journal", label: "Journal" },
  { href: "/app/attunement", label: "Attunement" },
  { href: "/app/circle", label: "Circle" },
];

export function Shell({ children, guide }: { children: React.ReactNode; guide?: boolean }) {
  const path = usePathname();
  const active = (h: string) => (h === "/app" ? path === "/app" : path.startsWith(h));
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 border-b border-line bg-night/85 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-6 px-5 py-3">
          <Link href="/app" className="flex items-center gap-2 text-gold">
            <Grain />
            <span className="font-serif text-xl tracking-wide text-ivory">The Quest</span>
          </Link>
          <nav className="hidden flex-1 items-center gap-1 md:flex">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href}
                className={`rounded-full px-3 py-1.5 text-sm transition ${active(n.href) ? "bg-gold/15 text-gold" : "text-mist hover:text-ivory"}`}>
                {n.label}
              </Link>
            ))}
            {guide && <Link href="/guide" className="ml-auto rounded-full border border-gold/40 px-3 py-1.5 text-sm text-gold">Guide</Link>}
          </nav>
          <Link href="/app/settings" className="ml-auto text-sm text-mist hover:text-ivory md:ml-0">Settings</Link>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-2 md:hidden">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href}
              className={`whitespace-nowrap rounded-full px-3 py-1 text-xs ${active(n.href) ? "bg-gold/15 text-gold" : "text-mist"}`}>{n.label}</Link>
          ))}
        </nav>
      </header>
      <main className="mx-auto max-w-6xl px-5 py-8">{children}</main>
    </div>
  );
}

export function Loading() {
  return <div className="py-24 text-center font-serif text-xl italic text-mist">A moment of stillness…</div>;
}
