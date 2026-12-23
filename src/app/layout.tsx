import type { Metadata } from "next";
import Link from "next/link";
import { Nav } from "@/components/Nav";
import "./globals.css";

export const metadata: Metadata = { title: { default: "Ranked Ledger", template: "%s | Ranked Ledger" }, description: "Clash of Clans ranked season history." };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: `try{const t=localStorage.getItem("theme");if(t)document.documentElement.dataset.theme=t}catch{}` }} /><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow:wght@400;500;600&family=Barlow+Condensed:wght@600;700&display=swap" /></head>
      <body>
        <header className="border-b border-line"><div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3">
          <Link href="/" className="font-display text-2xl font-bold">Ranked Ledger</Link><Nav />
        </div></header>
        <main className="mx-auto max-w-6xl px-5 py-7">{children}</main>
        <footer className="mx-auto max-w-6xl px-5 py-6 text-sm text-muted">Not affiliated with or endorsed by Supercell.</footer>
      </body>
    </html>
  );
}
