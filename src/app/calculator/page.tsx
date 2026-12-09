"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Save, Trash2 } from "@/components/icons";
import { useStore } from "@/lib/store";

const formatIDR = (n: number) => `Rp ${n.toLocaleString("id-ID")}`;

export default function CalculatorPage() {
  const { services, quotes, addQuote, removeQuote } = useStore();
  const [quoteName, setQuoteName] = useState("");
  const [selected, setSelected] = useState<Record<string, number>>({});
  const [discount, setDiscount] = useState(0);
  const [discountType, setDiscountType] = useState<"%" | "fixed">("%");
  const [taxRate, setTaxRate] = useState(11);
  const [saved, setSaved] = useState(false);

  const visible = services.filter((s) => s.visible);

  const toggleService = (id: string) => {
    setSelected((prev) => {
      const next = { ...prev };
      if (next[id]) delete next[id];
      else next[id] = 1;
      return next;
    });
    setSaved(false);
  };

  const items = useMemo(() => {
    return Object.entries(selected).map(([serviceId, qty]) => {
      const s = services.find((sv) => sv.id === serviceId)!;
      return { serviceId: s.id, serviceName: s.name, qty, unitPrice: s.price };
    });
  }, [selected, services]);

  const subtotal = items.reduce((sum, i) => sum + i.unitPrice * i.qty, 0);
  const discAmt = discountType === "%" ? Math.round(subtotal * (discount / 100)) : discount;
  const afterDisc = Math.max(0, subtotal - discAmt);
  const taxAmt = Math.round(afterDisc * (taxRate / 100));
  const grandTotal = afterDisc + taxAmt;

  const handleSave = () => {
    if (!quoteName || items.length === 0) return;
    addQuote({ id: "", name: quoteName, items, discount, discountType, taxRate, createdAt: Date.now() });
    setSaved(true);
    setQuoteName("");
    setSelected({});
  };

  return (
    <>
      <section className="clause">
        <span className="clause-no">Pasal 2</span>
        <div className="clause-body">
          <h1 className="page-title">Kalkulator Penawaran</h1>
          <p className="lede">Pilih layanan dari kartu tarif, atur jumlahnya, lalu simpan sebagai penawaran.</p>
          <div>
            <label className="label" htmlFor="quote-name">Nama proyek atau penawaran</label>
            <input
              id="quote-name"
              placeholder="mis. Redesain aplikasi Toko Anyar"
              className="field"
              value={quoteName}
              onChange={(e) => { setQuoteName(e.target.value); setSaved(false); }}
            />
          </div>
        </div>
      </section>

      <section className="clause">
        <span className="clause-no">Pasal 2.1</span>
        <div className="clause-body" style={{ gap: "0.75rem" }}>
          <h2 className="clause-title">Layanan yang dipilih</h2>
          {visible.length === 0 ? (
            <div className="note">Belum ada layanan yang tampil. Isi <Link href="/builder" style={{ color: "var(--seal)", textDecoration: "underline" }}>Pasal 1 di halaman Tarif</Link> lebih dulu.</div>
          ) : (
            <div>
              {visible.map((s) => {
                const on = !!selected[s.id];
                return (
                  <div key={s.id} className="row" style={{ gridTemplateColumns: "1fr auto", padding: 0, borderTop: "1px solid var(--rule-soft)" }}>
                    <button
                      type="button"
                      aria-pressed={on}
                      onClick={() => toggleService(s.id)}
                      className="row-select"
                      style={{ display: "grid", gridTemplateColumns: "2.5rem 1fr", alignItems: "center", gap: "0.5rem", minHeight: 56, padding: "0.6rem 0.25rem", border: 0 }}
                    >
                      <span className="checkbox" aria-hidden="true">{on ? "✓" : ""}</span>
                      <span>
                        <span style={{ fontWeight: 600 }}>{s.name}</span>
                        <span className="price" style={{ display: "block" }}>{formatIDR(s.price)} / {s.unit}</span>
                      </span>
                    </button>
                    {on && (
                      <div style={{ paddingRight: "0.25rem" }}>
                        <label className="label" htmlFor={`qty-${s.id}`} style={{ marginBottom: 0, textAlign: "right" }}>Jumlah</label>
                        <input
                          id={`qty-${s.id}`}
                          type="number"
                          min={1}
                          value={selected[s.id]}
                          onChange={(e) => setSelected({ ...selected, [s.id]: Math.max(1, Number(e.target.value) || 1) })}
                          className="field"
                          style={{ width: "5rem", textAlign: "center" }}
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {items.length > 0 && (
        <section className="clause">
          <span className="clause-no">Pasal 2.2</span>
          <div className="clause-body">
            <h2 className="clause-title">Rekapitulasi biaya</h2>
            <div className="grid-fields">
              <div>
                <label className="label" htmlFor="disc">Diskon</label>
                <input id="disc" type="number" min={0} className="field" value={discount} onChange={(e) => setDiscount(Number(e.target.value))} />
              </div>
              <div>
                <label className="label" htmlFor="disc-type">Jenis diskon</label>
                <select id="disc-type" className="select" value={discountType} onChange={(e) => setDiscountType(e.target.value as "%" | "fixed")}>
                  <option value="%">Persen (%)</option>
                  <option value="fixed">Nominal (Rp)</option>
                </select>
              </div>
              <div>
                <label className="label" htmlFor="tax">PPN / pajak (%)</label>
                <input id="tax" type="number" min={0} className="field" value={taxRate} onChange={(e) => setTaxRate(Number(e.target.value))} />
              </div>
            </div>

            <div className="recap" aria-live="polite">
              <div className="recap-line"><span>Subtotal</span><span className="price">{formatIDR(subtotal)}</span></div>
              {discAmt > 0 && (
                <div className="recap-line">
                  <span>Diskon {discountType === "%" ? `(${discount}%)` : ""}</span>
                  <span className="price">-{formatIDR(discAmt)}</span>
                </div>
              )}
              {taxAmt > 0 && <div className="recap-line"><span>PPN ({taxRate}%)</span><span className="price">{formatIDR(taxAmt)}</span></div>}
              <div className="recap-total"><span>Total nilai</span><span className="price">{formatIDR(grandTotal)}</span></div>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem", alignItems: "center", justifyContent: "flex-end" }}>
              {!quoteName && <span style={{ color: "var(--muted)" }}>Beri nama penawaran untuk menyimpan.</span>}
              <button type="button" onClick={handleSave} disabled={!quoteName || saved} className="btn btn-seal">
                <Save size={18} /> {saved ? "Penawaran tersimpan" : "Simpan penawaran"}
              </button>
            </div>
          </div>
        </section>
      )}

      {saved && items.length === 0 && (
        <div className="note note-seal" role="status">Penawaran tersimpan. Lanjutkan ke Pasal 3 untuk menerbitkan invoice.</div>
      )}

      {quotes.length > 0 && (
        <section className="clause">
          <span className="clause-no">Pasal 2.3</span>
          <div className="clause-body" style={{ gap: "0.75rem" }}>
            <h2 className="clause-title">Penawaran tersimpan</h2>
            <div>
              {quotes.map((q, i) => {
                const total = q.items.reduce((s, it) => s + it.unitPrice * it.qty, 0);
                const d = q.discountType === "%" ? Math.round(total * (q.discount / 100)) : q.discount;
                const after = Math.max(0, total - d);
                const tax = Math.round(after * (q.taxRate / 100));
                return (
                  <div key={q.id} className="row">
                    <span className="row-no">{String(i + 1).padStart(2, "0")}</span>
                    <div style={{ minWidth: 0 }}>
                      <p style={{ fontWeight: 600 }}>{q.name}</p>
                      <p className="price" style={{ color: "var(--muted)" }}>{q.items.length} item · {formatIDR(after + tax)}</p>
                    </div>
                    <div className="row-actions" style={{ display: "flex" }}>
                      <button type="button" onClick={() => removeQuote(q.id)} aria-label={`Hapus penawaran ${q.name}`} className="btn btn-icon btn-danger">
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
