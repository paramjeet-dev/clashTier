"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [["/", "Search"], ["/season", "Seasons"], ["/leaderboard", "Leaderboards"], ["/cutoffs", "Cutoffs"], ["/about", "About"]];
export function Nav() {
  const path = usePathname().replace(/(.)\/$/, "$1");
  const toggle = () => {
    const root = document.documentElement;
    const dark = root.dataset.theme ? root.dataset.theme === "dark" : !matchMedia("(prefers-color-scheme: light)").matches;
    root.dataset.theme = dark ? "light" : "dark";
    try { localStorage.setItem("theme", root.dataset.theme); } catch {}
  };
  return (
    <header className="sticky top-0 z-10 flex flex-wrap items-center gap-2 border-b border-line bg-panel px-4 py-2 lg:h-screen lg:w-56 lg:flex-col lg:items-stretch lg:border-b-0 lg:border-r lg:py-5">
      <Link href="/" className="mr-auto font-display text-2xl font-bold lg:mr-0 lg:mb-5 lg:px-3 flex items-center gap-2 text-gold"><img src="/logo.png" alt="" className="h-10 w-10 rounded-lg object-cover" /><span className="hidden sm:inline">clashTier</span></Link>
      <nav className="order-last flex w-full gap-1 overflow-x-auto lg:order-none lg:w-auto lg:flex-col">
        {LINKS.map(([href, label]) => <Link key={href} href={href} aria-current={path === href ? "page" : undefined} className={`rounded-lg px-3 py-2 ${path === href ? "bg-accent font-semibold text-white" : "text-muted hover:text-ink"}`}>{label}</Link>)}
      </nav>
      <button onClick={toggle} aria-label="Switch between light and dark" className="h-10 w-10 rounded-lg border border-line lg:mt-auto">◐</button>
    </header>
  );
}
