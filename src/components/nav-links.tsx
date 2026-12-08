"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/builder", label: "Tarif" },
  { href: "/calculator", label: "Kalkulator" },
  { href: "/invoice", label: "Invoice" },
];

export function NavLinks() {
  const pathname = usePathname();
  return (
    <nav aria-label="Navigasi utama" className="nav">
      {links.map((l) => (
        <Link
          key={l.href}
          href={l.href}
          aria-current={pathname.startsWith(l.href) ? "page" : undefined}
          className="nav-link"
        >
          {l.label}
        </Link>
      ))}
    </nav>
  );
}
