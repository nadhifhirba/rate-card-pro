"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Plus, Save } from "@/components/icons";
import { Dock } from "@/components/dock";
import { ConfirmDelete } from "@/components/confirm-delete";
import { useStore } from "@/lib/store";
import { MAX_PRICE, MAX_QTY, priceLine, rp, totals, unitNoun } from "@/lib/format";
import type { Totals } from "@/lib/format";

const numErr = (raw: string, opts: { label: string; max: number; allowZero?: boolean; integer?: boolean; unit?: "%" | "Rp" }): string => {
  const t = raw.trim();
  if (t === "") return opts.allowZero ? "" : `Isi ${opts.label}.`;
  if (!/^-?\d+(\.\d+)?$/.test(t)) return `${opts.label[0].toUpperCase() + opts.label.slice(1)} harus berupa angka.`;
  const n = Number(t);
  if (n < 0) return `${opts.label[0].toUpperCase() + opts.label.slice(1)} tidak boleh negatif.`;
  if (n === 0 && !opts.allowZero) return `${opts.label[0].toUpperCase() + opts.label.slice(1)} harus lebih dari 0.`;
  if (opts.integer && !Number.isInteger(n)) return `${opts.label[0].toUpperCase() + opts.label.slice(1)} harus bilangan bulat.`;
  const cap = opts.max.toLocaleString("id-ID");
  const capText = opts.unit === "%" ? `${cap}%` : opts.unit === "Rp" ? `Rp ${cap}` : cap;
  if (n > opts.max) return `${opts.label[0].toUpperCase() + opts.label.slice(1)} maksimal ${capText}.`;
  return "";
};

export default function CalculatorPage() {
  const { services, quotes, addQuote, removeQuote } = useStore();
  const [quoteName, setQuoteName] = useState("");
  const [nameTouched, setNameTouched] = useState(false);
  const [selected, setSelected] = useState<Record<string, string>>({});
  const [discount, setDiscount] = useState("0");
  const [discountType, setDiscountType] = useState<"%" | "fixed">("%");
  const [taxRate, setTaxRate] = useState("11");
  const [saved, setSaved] = useState<{ name: string; total: number } | null>(null);

  const visible = services.filter((s) => s.visible);

  const toggleService = (id: string) => {
    setSelected((prev) => {
      const next = { ...prev };
      if (next[id] !== undefined) delete next[id];
      else next[id] = "1";
      return next;
    });
    setSaved(null);
  };

  const qtyErrors = useMemo(() => {
    const out: Record<string, string> = {};
    for (const [id, raw] of Object.entries(selected)) out[id] = numErr(raw, { label: "kuantitas", max: MAX_QTY, integer: true });
    return out;
  }, [selected]);

  const items = useMemo(() => {
    return Object.entries(selected).flatMap(([serviceId, raw]) => {
      const s = services.find((sv) => sv.id === serviceId);
      const qty = Number(raw);
      if (!s || !Number.isFinite(qty)) return [];
      return [{ serviceId: s.id, serviceName: s.name, qty: Math.max(0, qty), unitPrice: s.price }];
    });
  }, [selected, services]);

  const discNum = Number(discount) || 0;
  const taxNum = Number(taxRate) || 0;
  const discountErr = numErr(discount, {
    label: "diskon",
    max: discountType === "%" ? 100 : MAX_PRICE,
    allowZero: true,
    unit: discountType === "%" ? "%" : "Rp",
  });
  const taxErr = numErr(taxRate, { label: "PPN", max: 100, allowZero: true, unit: "%" });

  const live = totals(items, discNum, discountType, taxNum);
  const discOver = discountType === "fixed" && discNum > live.subtotal && live.subtotal > 0;
  const figuresValid = !discountErr && !discOver && !taxErr && !Object.values(qtyErrors).some(Boolean);
  const lastGood = useRef<{ t: Totals; disc: number; type: "%" | "fixed"; tax: number } | null>(null);
  if (figuresValid) lastGood.current = { t: live, disc: discNum, type: discountType, tax: taxNum };
  const shown = figuresValid ? lastGood.current : lastGood.current && lastGood.current.t.subtotal === live.subtotal ? lastGood.current : null;
  const grandTotal = shown ? shown.t.total : live.total;
  const savedRef = useRef<HTMLDivElement>(null);
  const recapNo = visible.length > 0 ? 3 : 0;
  const savedNo = recapNo ? 4 : 3;

  const nameErr = quoteName.trim() === "" ? "Beri nama penawaran." : "";
  const hasQtyErr = Object.values(qtyErrors).some(Boolean);
  const reasonParts = [
    nameErr ? "beri nama penawaran" : "",
    items.length === 0 ? "pilih minimal satu layanan" : "",
    hasQtyErr ? "perbaiki kuantitas yang salah" : "",
    discountErr ? discountErr.toLowerCase().replace(/\.$/, "") : discOver ? "diskon nominal melebihi subtotal" : "",
    taxErr ? taxErr.toLowerCase().replace(/\.$/, "") : "",
  ].filter(Boolean);
  const reason = reasonParts.length ? `${reasonParts.join("; ")}.` : "";
  const canSave = reason === "";

  const handleSave = () => {
    if (!canSave) return;
    addQuote({
      id: "",
      name: quoteName.trim(),
      items,
      discount: discNum,
      discountType,
      taxRate: taxNum,
      createdAt: Date.now(),
    });
    setSaved({ name: quoteName.trim(), total: live.total });
    setQuoteName("");
    setNameTouched(false);
    setSelected({});
  };

  useEffect(() => {
    if (saved) savedRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [saved]);

  return (
    <>
      <header className="band band-page">
        <div className="band-inner">
          <h1 className="display">
            <span className="line-mask"><span className="line-rise">Penawaran</span></span>
          </h1>
          <p className="band-lede fade-in">Pilih layanan dari Kartu Tarif, atur kuantitasnya, lalu&nbsp;simpan.</p>
        </div>
      </header>

      <div className="page">
        <section className="clause">
          <span className="clause-no">Pasal 2.1</span>
          <div className="clause-body">
            <h2 className="mid">Nama penawaran</h2>
            <div>
              <label className="label" htmlFor="quote-name">Nama proyek<span className="req">wajib</span></label>
              <input
                id="quote-name"
                placeholder="mis. Redesain aplikasi Toko Anyar"
                className="field"
                value={quoteName}
                aria-invalid={nameTouched && !!nameErr}
                aria-describedby="quote-name-err"
                onBlur={() => setNameTouched(true)}
                onChange={(e) => { setQuoteName(e.target.value); setSaved(null); }}
              />
              {nameTouched && nameErr && <p id="quote-name-err" className="field-error">{nameErr}</p>}
            </div>
          </div>
        </section>

        <section className="clause">
          <span className="clause-no">Pasal 2.2</span>
          <div className="clause-body" style={{ gap: "0.75rem" }}>
            <h2 className="mid">Pilih layanan</h2>
            {visible.length === 0 ? (
              <div className="note">
                <p>Belum ada layanan yang ditampilkan. Tambahkan layanan di Kartu Tarif, lalu kembali ke sini.</p>
                <Link href="/builder" className="btn btn-primary"><Plus size={18} /> Tambah layanan</Link>
              </div>
            ) : (
              <div>
                {visible.map((s) => {
                  const on = selected[s.id] !== undefined;
                  const err = on ? qtyErrors[s.id] : "";
                  return (
                    <div key={s.id} style={{ borderTop: "1px solid var(--rule)" }}>
                      <div className="pick-row" style={{ background: on ? "var(--tint)" : undefined }}>
                        <button
                          type="button"
                          aria-pressed={on}
                          onClick={() => toggleService(s.id)}
                          className="row-select"
                          style={{ display: "grid", gridTemplateColumns: "2.5rem 1fr", alignItems: "center", gap: "0.5rem", minHeight: 56, padding: "0.6rem 0.25rem" }}
                        >
                          <span className="checkbox" aria-hidden="true">{on ? "✓" : ""}</span>
                          <span>
                            <span style={{ fontWeight: 600, display: "block" }}>{s.name}</span>
                            <span style={{ display: "block", whiteSpace: "nowrap" }}>{priceLine(s.price, s.unit)}</span>
                          </span>
                        </button>
                        {on && (
                          <div className="pick-qty">
                            <label className="label" htmlFor={`qty-${s.id}`}>Kuantitas</label>
                            <div className="field-unit qty-unit" data-unit={unitNoun(s.unit)} style={{ ["--unit-w" as string]: `${unitNoun(s.unit).length * 0.56 + 0.5}rem` }}>
                              <input
                                id={`qty-${s.id}`}
                                inputMode="numeric"
                                value={selected[s.id]}
                                aria-invalid={!!err}
                                aria-describedby={`qty-err-${s.id}`}
                                onChange={(e) => { setSelected({ ...selected, [s.id]: e.target.value }); setSaved(null); }}
                                className="field"
                                style={{ width: `${unitNoun(s.unit).length * 0.56 + 5}rem` }}
                              />
                            </div>
                          </div>
                        )}
                      </div>
                      {err && <p id={`qty-err-${s.id}`} className="field-error" style={{ paddingLeft: "3rem", paddingBottom: "0.5rem" }}>{err}</p>}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {recapNo > 0 && (
          <section className="clause">
            <span className="clause-no">Pasal 2.{recapNo}</span>
            <div className="clause-body">
              <h2 className="mid">Rincian biaya</h2>
              <div className="grid-fields">
                <div className="disc-group">
                  <label className="label" htmlFor="disc">Diskon</label>
                  <div className="disc-pair">
                    <div className="field-unit" data-unit={discountType === "%" ? "%" : "Rp"}>
                      <input id="disc" inputMode="decimal" className="field" value={discount} aria-invalid={!!discountErr || discOver} aria-describedby="disc-err" onChange={(e) => { setDiscount(e.target.value); setSaved(null); }} />
                    </div>
                    <select id="disc-type" aria-label="Jenis diskon" className="select" value={discountType} onChange={(e) => { setDiscountType(e.target.value as "%" | "fixed"); setSaved(null); }}>
                      <option value="%">Persen (%)</option>
                      <option value="fixed">Nominal (Rp)</option>
                    </select>
                  </div>
                  {(discountErr || discOver) && <p id="disc-err" className="field-error">{discountErr || "Diskon nominal melebihi subtotal."}</p>}
                </div>
                <div>
                  <label className="label" htmlFor="tax">PPN (%)</label>
                  <input id="tax" inputMode="decimal" className="field" value={taxRate} aria-invalid={!!taxErr} aria-describedby="tax-err" onChange={(e) => { setTaxRate(e.target.value); setSaved(null); }} />
                  {taxErr ? <p id="tax-err" className="field-error">{taxErr}</p> : <p className="hint">Tarif PPN umum saat ini 11%.</p>}
                </div>
              </div>
              {items.length === 0 && <p className="recap-hint">Belum ada layanan dipilih. Centang layanan di atas, rinciannya muncul di sini.</p>}
              {items.length > 0 && shown && !figuresValid && <p className="recap-note">Angka di bawah memakai isian terakhir yang benar. Perbaiki kolom yang ditandai merah untuk menghitung ulang.</p>}
              {items.length > 0 && !shown && <p className="recap-note">Total muncul setelah kolom yang ditandai merah diperbaiki.</p>}

              {items.length === 0 ? (
                <div className="recap recap-empty" aria-live="polite">
                  <div className="recap-line"><span>Subtotal</span><span>{rp(0)}</span></div>
                  <div className="recap-line"><span>PPN</span><span>{rp(0)}</span></div>
                  <div className="recap-total"><span>Total</span><span>{rp(0)}</span></div>
                </div>
              ) : shown ? (
                <div className={`recap${figuresValid ? "" : " recap-frozen"}`} aria-live="polite">
                  <div className="recap-line"><span>Subtotal</span><span>{rp(shown.t.subtotal)}</span></div>
                  {shown.t.discount > 0 && (
                    <div className="recap-line">
                      <span>Diskon {shown.type === "%" ? `(${shown.disc.toLocaleString("id-ID")}%)` : "(nominal)"}</span>
                      <span>{"−"}{rp(shown.t.discount)}</span>
                    </div>
                  )}
                  {shown.t.tax > 0 && <div className="recap-line"><span>PPN ({shown.tax.toLocaleString("id-ID")}%)</span><span>{rp(shown.t.tax)}</span></div>}
                  <div className="recap-total"><span>Total</span><span>{rp(shown.t.total)}</span></div>
                </div>
              ) : (
                <div className="recap recap-frozen" aria-live="polite">
                  <div className="recap-line"><span>Subtotal</span><span>{rp(live.subtotal)}</span></div>
                </div>
              )}
            </div>
          </section>
        )}

        {saved && (
          <section className="clause">
            <span className="clause-no">Lanjut</span>
            <div className="clause-body">
              <div className="note note-ok" role="status" ref={savedRef}>Penawaran {saved.name} tersimpan, total {rp(saved.total)}.</div>
              <Link href="/invoice" className="next-link">Terbitkan Invoice, Pasal&nbsp;3</Link>
            </div>
          </section>
        )}

        {quotes.length > 0 && (
          <section className="clause">
            <span className="clause-no">Pasal 2.{savedNo}</span>
            <div className="clause-body" style={{ gap: "0.75rem" }}>
              <h2 className="mid">Penawaran tersimpan</h2>
              <div>
                {quotes.map((q, i) => {
                  const t = totals(q.items, q.discount, q.discountType, q.taxRate);
                  return (
                    <div key={q.id} className="row">
                      <span className="row-no">{String(i + 1).padStart(2, "0")}</span>
                      <div style={{ minWidth: 0 }}>
                        <p className="row-title">{q.name}</p>
                        <p style={{ color: "var(--muted)" }}>{q.items.length}&nbsp;item · Total {rp(t.total)}</p>
                      </div>
                      <div className="row-actions">
                        <ConfirmDelete name={q.name} label="Hapus" question={`Hapus penawaran ${q.name}?`} onConfirm={() => removeQuote(q.id)} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        )}
      </div>

      <Dock
        label={saved ? `Penawaran tersimpan: ${saved.name}` : "Total"}
        value={saved ? rp(saved.total) : shown || figuresValid ? rp(grandTotal) : "Belum dihitung"}
        reason={saved ? "Pilih layanan lagi untuk menyusun penawaran berikutnya." : canSave ? undefined : `Belum bisa disimpan: ${reason}`}
      >
        <button type="button" onClick={handleSave} disabled={!canSave} className="btn btn-light">
          <Save size={18} />
          <span className="dock-long">{saved ? "Penawaran tersimpan" : "Simpan penawaran"}</span>
          <span className="dock-short">{saved ? "Tersimpan" : "Simpan"}</span>
        </button>
      </Dock>
    </>
  );
}
