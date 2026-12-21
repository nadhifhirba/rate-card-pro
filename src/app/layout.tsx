import pkg from "../../package.json";
import type { Metadata, Viewport } from "next";
import { SwRegister } from '@/components/sw-register';
import type { ReactNode } from "react";
import "@fontsource-variable/newsreader";
import "@fontsource/ibm-plex-sans/400.css";
import "@fontsource/ibm-plex-sans/500.css";
import "@fontsource/ibm-plex-sans/600.css";
import "@fontsource/ibm-plex-sans/700.css";
import { Rail } from "@/components/rail";

import "./globals.css";

export const metadata: Metadata = {
  appleWebApp: { capable: true, title: 'Kontrak', statusBarStyle: 'default' },
  icons: { icon: [{ url: '/icon.svg', type: 'image/svg+xml' }], apple: '/icons/apple-touch-icon.png' },
  title: { default: "Kontrak, kartu tarif dan invoice untuk freelancer", template: "%s · Kontrak" },
  description:
    "Susun kartu tarif, hitung penawaran proyek, dan terbitkan invoice dalam satu dokumen bernomor pasal. Untuk freelancer Indonesia.",
};

export const viewport: Viewport = {
  viewportFit: 'cover',
  width: "device-width",
  initialScale: 1,
  themeColor: "#14213d",
};

const UPDATED = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jakarta" }).format(new Date());

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="id">
      <body>
        <SwRegister />
        <a href="#content" className="skip-link">
          Lewati ke konten utama
        </a>
        <Rail />
        <main id="content" tabIndex={-1} className="main">
          {children}
          <p className="endnote">Kontrak versi {pkg.version} · diperbarui {UPDATED}</p>
        </main>
      </body>
    </html>
  );
}
