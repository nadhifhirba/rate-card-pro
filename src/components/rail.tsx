"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const sections = [
  { href: "/builder", no: "Pasal 1", label: "Kartu Tarif" },
  { href: "/calculator", no: "Pasal 2", label: "Penawaran" },
  { href: "/invoice", no: "Pasal 3", label: "Invoice" },
];

const today = () =>
  new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric" }).format(new Date());

export function Rail() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [date, setDate] = useState("10 Des 2026");
  const current = sections.find((s) => pathname.startsWith(s.href));

  useEffect(() => {
    setDate(today());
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
        aria-controls="rail-panel"
        onClick={() => setOpen((v) => !v)}
      >
        <span className="rail-menu-bars" aria-hidden="true" />
        <span className="sr-only">{open ? "Tutup daftar pasal" : "Buka daftar pasal"}</span>
      </button>
      <Link href="/" className="rail-mark">
        Kontrak
      </Link>
      <p className="rail-section">{current ? `${current.no}, ${current.label}` : "Perjanjian tarif"}</p>
      <p className="rail-date">{date}</p>

      {open && (
        <nav id="rail-panel" className="rail-panel" aria-label="Daftar pasal">
          <Link href="/" className="rail-link" aria-current={pathname === "/" ? "page" : undefined}>
            <span className="rail-link-no">Awal</span>
            <span className="rail-link-name">Beranda</span>
          </Link>
          {sections.map((s) => (
            <Link
              key={s.href}
              href={s.href}
              className="rail-link"
              aria-current={pathname.startsWith(s.href) ? "page" : undefined}
            >
              <span className="rail-link-no">{s.no}</span>
              <span className="rail-link-name">{s.label}</span>
            </Link>
          ))}
        </nav>
      )}
    </aside>
  );
}
