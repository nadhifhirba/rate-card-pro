"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { todayWIB, fmtDate } from "@/lib/format";
import { Lockup } from "@/components/logo";
import { useStore } from "@/lib/store";

const sections = [
  { href: "/", no: "Mukadimah", label: "Beranda" },
  { href: "/builder", no: "Pasal 1", label: "Kartu Tarif" },
  { href: "/calculator", no: "Pasal 2", label: "Penawaran" },
  { href: "/invoice", no: "Pasal 3", label: "Invoice" },
];

export function Rail() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [date, setDate] = useState("");
  const isOn = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const current = sections.find((s) => s.href !== "/" && isOn(s.href));
  const nServices = useStore((s) => s.services.filter((x) => x.visible).length);
  const nQuotes = useStore((s) => s.quotes.length);
  const nInvoices = useStore((s) => s.invoices.length);
  const counts: Record<string, { text: string; empty: boolean }> = date
    ? {
        "/builder": { text: nServices ? `${nServices} layanan tampil` : "belum ada", empty: nServices === 0 },
        "/calculator": { text: nQuotes ? `${nQuotes} tersimpan` : "belum ada", empty: nQuotes === 0 },
        "/invoice": { text: nInvoices ? `${nInvoices} terbit` : "belum ada", empty: nInvoices === 0 },
      }
    : {};

  useEffect(() => {
    setDate(fmtDate(todayWIB()));
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <aside className="rail">
      <button
        type="button"
        className="rail-menu"
        aria-expanded={open}
        aria-controls="rail-nav"
        onClick={() => setOpen((v) => !v)}
      >
        <span className="rail-menu-bars" aria-hidden="true" />
        <span className="sr-only">{open ? "Tutup daftar pasal" : "Buka daftar pasal"}</span>
      </button>
      <Link href="/" className="rail-mark" aria-label="Kontrak, ke beranda">
        <Lockup />
      </Link>
      <p className="rail-section">{current ? `${current.no}, ${current.label}` : "Beranda"}</p>

      <nav id="rail-nav" className={`rail-nav${open ? " open" : ""}`} aria-label="Daftar pasal">
        {sections.map((s) => (
          <Link
            key={s.href}
            href={s.href}
            className="rail-link"
            aria-current={isOn(s.href) ? "page" : undefined}
          >
            <span className="rail-link-no">{s.no}</span>
            <span className="rail-link-name">{s.label}</span>
            {counts[s.href] && (
              <span className={`rail-link-count${counts[s.href].empty ? " is-empty" : ""}`}>{counts[s.href].text}</span>
            )}
          </Link>
        ))}
      </nav>

      <div className="rail-foot">
        <p className="rail-promise">Data tersimpan di peramban ini, tidak dikirim ke server.</p>
        <p className="rail-date">{date || "\u00a0"}</p>
      </div>
    </aside>
  );
}
