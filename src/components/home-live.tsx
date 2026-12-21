"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import { rp, unitNoun } from "@/lib/format";

export function HomeLive() {
  const services = useStore((s) => s.services);
  const quotes = useStore((s) => s.quotes);
  const invoices = useStore((s) => s.invoices);
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);

  const shown = services.filter((s) => s.visible);
  const unpaid = invoices.filter((i) => i.status !== "paid").length;

  return (
    <section className="closing live-card" aria-label="Kartu tarif Anda saat ini">
      <div className="live-head">
        <h2 className="mid">Kartu tarif Anda</h2>
        <span className="live-count">{ready ? `${shown.length} layanan tampil` : " "}</span>
      </div>
      <ul className="live-list">
        {(ready ? shown.slice(0, 4) : []).map((s) => (
          <li key={s.id}>
            <span className="live-name">{s.name}</span>
            <span className="live-price">{rp(s.price)}<small> per&nbsp;{unitNoun(s.unit)}</small></span>
          </li>
        ))}
        {ready && shown.length === 0 && <li className="live-empty">Belum ada layanan yang tampil.</li>}
        {ready && shown.length > 4 && <li className="live-more">dan {shown.length - 4} layanan lain</li>}
      </ul>
      <p className="live-meta live-foot">
        {!ready ? (
          " "
        ) : quotes.length === 0 ? (
          <>
            Belum ada penawaran. <Link href="/calculator" className="text-link">Buat di Pasal 2</Link>
          </>
        ) : (
          `${quotes.length} penawaran tersimpan${unpaid > 0 ? ` · ${unpaid} invoice belum lunas` : ""}`
        )}
      </p>
      <p className="live-foot">
        Tersimpan di peramban ini. <Link href="/builder" className="text-link">Ubah di Pasal 1</Link>
      </p>
    </section>
  );
}
