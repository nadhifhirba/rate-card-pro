"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { todayWIB, fmtDate } from "@/lib/format";
import { Mark, Wordmark } from "@/components/logo";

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
        <Mark />
        <Wordmark />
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
