import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { IBM_Plex_Mono, Newsreader } from "next/font/google";
import Link from "next/link";
import { NavLinks } from "@/components/nav-links";

import "./globals.css";

const newsreader = Newsreader({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-newsreader",
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-plex-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Rate Card Pro — Perjanjian tarif untuk freelancer",
  description:
    "Susun kartu tarif, hitung proyek, dan terbitkan invoice sebagai satu perjanjian bernomor pasal. Untuk freelancer Indonesia.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f8f4ea",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="id">
      <body className={`${newsreader.variable} ${plexMono.variable}`}>
        <a href="#content" className="skip-link">
          Lewati ke konten utama
        </a>
        <div className="desk">
          <header className="masthead">
            <Link href="/" className="wordmark">
              Rate Card Pro
            </Link>
            <NavLinks />
          </header>

          <main id="content" tabIndex={-1} className="sheet">
            {children}
          </main>

          <footer className="colophon">Rate Card Pro · 2026</footer>
        </div>
      </body>
    </html>
  );
}
