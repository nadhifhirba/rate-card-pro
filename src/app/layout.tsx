import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Playfair_Display, Source_Serif_4 } from "next/font/google";
import Link from "next/link";
import { Calculator, FileText, LayoutDashboard } from "@/components/icons";

import "./globals.css";

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-playfair",
  display: "swap",
});

const sourceSerif = Source_Serif_4({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-source-serif",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Rate Card Pro — Editorial Freelancer Pricing",
  description: "Swiss-brutalist pricing tools for Indonesian freelancers.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0E0D0C",
};

const navItems = [
  { href: "/builder", label: "Builder", icon: LayoutDashboard },
  { href: "/calculator", label: "Calculator", icon: Calculator },
  { href: "/invoice", label: "Invoice", icon: FileText },
];

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="id" className="dark" suppressHydrationWarning>
      <body className={`${playfair.variable} ${sourceSerif.variable} bg-[#0E0D0C] text-[#F0EBE0] antialiased`}>
        <a href="#content" className="skip-link">
          Lewati ke konten utama
        </a>
        <div className="mx-auto flex min-h-screen w-full max-w-6xl flex-col px-6 py-6 sm:px-10">
          {/* Header */}
          <header className="mb-20 flex items-center justify-between border-b border-[#2A2724] pb-6">
            <Link href="/" className="flex items-baseline gap-2 no-underline">
              <h1
                className="text-xl font-bold tracking-tight text-[#F0EBE0]"
                style={{ fontFamily: "var(--font-playfair)" }}
              >
                Rate Card{" "}
                <span style={{ fontStyle: "italic", color: "#C8A96E" }}>Pro</span>
              </h1>
              <span className="hidden sm:inline text-[10px] uppercase tracking-[0.3em] text-[#7A7568]">
                Pricing
              </span>
            </Link>

            <nav aria-label="Navigasi utama" className="flex items-center gap-8">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="flex items-center gap-1.5 t-ui font-semibold uppercase tracking-[0.12em] text-[#7A7568] transition-colors hover:text-[#C8A96E]"
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </header>

          <main id="content" tabIndex={-1} className="flex-1 outline-none">
            {children}
          </main>

          {/* Footer */}
          <footer className="mt-auto border-t border-[#2A2724] pt-8 pb-4 text-center">
            <span className="t-eyebrow text-[#7A7568]">
              Rate Card Pro · 2026
            </span>
          </footer>
        </div>
      </body>
    </html>
  );
}
