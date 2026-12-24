import type { Metadata } from "next";
import Link from "next/link";
import { Nav } from "@/components/Nav";
import "./globals.css";

export const metadata: Metadata = { title: { default: "clashTier", template: "%s | clashTier" }, description: "Clash of Clans ranked season history." };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: `try{const t=localStorage.getItem("theme");if(t)document.documentElement.dataset.theme=t}catch{}` }} /><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow:wght@400;500;600&family=Barlow+Condensed:wght@600;700&display=swap" /></head>
      <body>
        <div className="lg:flex">
          <Nav />
          <div className="min-w-0 flex-1">
            <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">{children}</main>
            <footer className="mx-auto max-w-6xl px-6 py-6 text-sm text-muted">clashTier is unofficial and not endorsed by Supercell. Game images belong to Supercell and are served by ClashKing.</footer>
          </div>
        </div>
      </body>
    </html>
  );
}
