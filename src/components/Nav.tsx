"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [["/", "Search"], ["/season", "Seasons"], ["/about", "About"]];
export function Nav() {
  const path = usePathname().replace(/(.)\/$/, "$1");
  const toggle = () => {
    const root = document.documentElement;
    const dark = root.dataset.theme ? root.dataset.theme === "dark" : !matchMedia("(prefers-color-scheme: light)").matches;
    root.dataset.theme = dark ? "light" : "dark";
    try { localStorage.setItem("theme", root.dataset.theme); } catch {}
  };
  return (
    <nav className="flex items-center gap-4">
      {LINKS.map(([href, label]) => <Link key={href} href={href} aria-current={path === href ? "page" : undefined} className={`py-2 ${path === href ? "font-semibold text-gold" : "text-sky"}`}>{label}</Link>)}
      <button onClick={toggle} aria-label="Switch between light and dark" className="h-11 w-11 rounded-lg border border-line text-lg">◐</button>
    </nav>
  );
}
