import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { IBM_Plex_Sans, Newsreader } from "next/font/google";
import Link from "next/link";
import { NavLinks } from "@/components/nav-links";

import "./globals.css";

const newsreader = Newsreader({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-newsreader",
  display: "swap",
});

const plexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plex-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Kontrak — kartu tarif, penawaran, dan invoice untuk freelancer",
  description:
    "Susun kartu tarif, hitung penawaran proyek, dan terbitkan invoice dalam satu dokumen bernomor pasal. Untuk freelancer Indonesia.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#ffffff",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="id">
      <body className={`${newsreader.variable} ${plexSans.variable}`}>
        <a href="#content" className="skip-link">
          Lewati ke konten utama
        </a>
        <div className="desk">
          <header className="masthead">
            <Link href="/" className="wordmark">
              Kontrak
            </Link>
            <NavLinks />
          </header>

          <main id="content" tabIndex={-1} className="sheet">
            {children}
          </main>

          <footer className="colophon">Kontrak, dokumen tarif freelancer, edisi Desember 2026</footer>
        </div>
      </body>
    </html>
  );
}
