"use client";

import { useEffect, useMemo, useState } from "react";
import { jsPDF } from "jspdf";
import { ChevronDown, ChevronRight, FileDown, Plus, Trash2 } from "@/components/icons";
import { useStore } from "@/lib/store";
import type { Invoice, Quote } from "@/lib/store";

const f = (n: number) => `Rp ${n.toLocaleString("id-ID")}`;

const statusLabel: Record<Invoice["status"], string> = {
  draft: "Draft",
  sent: "Terkirim",
  paid: "Lunas",
};

const statusTone: Record<Invoice["status"], string> = {
  draft: "",
  sent: "status-sent",
  paid: "status-paid",
};

const nextInvoiceNumber = (counter: number) => `INV-${String(counter + 1).padStart(3, "0")}`;

const toISODate = (d: Date) => d.toISOString().slice(0, 10);
const defaultDueDate = () => {
  const d = new Date();
  d.setDate(d.getDate() + 7);
  return toISODate(d);
};

const fmtDate = (value: string) => {
  if (!value) return "—";
  const dt = new Date(value);
  if (Number.isNaN(dt.getTime())) return value;
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(dt);
};

const blankDraft = (counter: number) => ({
  quoteId: "",
  clientName: "",
  clientCompany: "",
  clientAddress: "",
  dueDate: defaultDueDate(),
  bankName: "",
  bankAccount: "",
  bankHolder: "",
  ewallets: "",
  discount: 0,
  discountType: "%" as "%" | "fixed",
  taxRate: 11,
  items: [] as Quote["items"],
  createdAt: Date.now(),
  status: "draft" as Invoice["status"],
  draftNumber: nextInvoiceNumber(counter),
});

export default function InvoicePage() {
  const { profile, quotes, invoices, invoiceCounter, addInvoice, updateInvoice, removeInvoice } = useStore();
  const [mounted, setMounted] = useState(false);
  const [collapsedPreview, setCollapsedPreview] = useState(false);
  const [draft, setDraft] = useState(() => blankDraft(invoiceCounter));

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!draft.quoteId) return;
    const q = quotes.find((x) => x.id === draft.quoteId);
    if (!q) return;
    setDraft((cur) => ({
      ...cur,
      items: q.items.map((i) => ({ ...i })),
      discount: q.discount,
      discountType: q.discountType,
      taxRate: q.taxRate,
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quotes]);

  const isPristine =
    !draft.quoteId &&
    !draft.clientName &&
    !draft.clientCompany &&
    !draft.clientAddress &&
    !draft.items.length &&
    !draft.bankName &&
    !draft.bankAccount &&
    !draft.bankHolder &&
    !draft.ewallets &&
    draft.discount === 0 &&
    draft.taxRate === 11;

  useEffect(() => {
    if (!mounted || !isPristine) return;
    setDraft((cur) => ({ ...cur, draftNumber: nextInvoiceNumber(invoiceCounter) }));
  }, [invoiceCounter, isPristine, mounted]);

  const selectedQuote = useMemo(() => quotes.find((q) => q.id === draft.quoteId) ?? null, [draft.quoteId, quotes]);

  const numbers = useMemo(() => {
    const subtotal = draft.items.reduce((sum, item) => sum + item.qty * item.unitPrice, 0);
    const discountValue =
      draft.discountType === "%"
        ? subtotal * (Math.max(0, draft.discount) / 100)
        : Math.min(Math.max(0, draft.discount), subtotal);
    const taxable = Math.max(0, subtotal - discountValue);
    const taxValue = taxable * (Math.max(0, draft.taxRate) / 100);
    const total = Math.max(0, taxable + taxValue);
    return { subtotal, discountValue, taxable, taxValue, total };
  }, [draft.discount, draft.discountType, draft.items, draft.taxRate]);

  const previewInvoice = useMemo(
    () => ({
      number: draft.draftNumber,
      quoteId: draft.quoteId,
      clientName: draft.clientName,
      clientCompany: draft.clientCompany,
      clientAddress: draft.clientAddress,
      dueDate: draft.dueDate,
      bankName: draft.bankName,
      bankAccount: draft.bankAccount,
      bankHolder: draft.bankHolder,
      ewallets: draft.ewallets,
      items: draft.items,
      discount: draft.discount,
      discountType: draft.discountType,
      taxRate: draft.taxRate,
      createdAt: draft.createdAt,
      status: draft.status,
    }),
    [draft]
  );

  const handleQuoteChange = (quoteId: string) => {
    if (!quoteId) {
      setDraft((cur) => ({
        ...blankDraft(invoiceCounter),
        clientName: cur.clientName,
        clientCompany: cur.clientCompany,
        clientAddress: cur.clientAddress,
        dueDate: cur.dueDate || defaultDueDate(),
        bankName: cur.bankName,
        bankAccount: cur.bankAccount,
        bankHolder: cur.bankHolder,
        ewallets: cur.ewallets,
      }));
      return;
    }

    const q = quotes.find((item) => item.id === quoteId);
    if (!q) return;

    setDraft((cur) => ({
      ...cur,
      quoteId,
      draftNumber: nextInvoiceNumber(invoiceCounter),
      items: q.items.map((item) => ({ ...item })),
      discount: q.discount,
      discountType: q.discountType,
      taxRate: q.taxRate,
      createdAt: Date.now(),
    }));
  };

  const updateItem = (index: number, patch: Partial<Quote["items"][number]>) => {
    setDraft((cur) => ({
      ...cur,
      items: cur.items.map((item, i) => (i === index ? { ...item, ...patch } : item)),
    }));
  };

  const removeItem = (index: number) => {
    setDraft((cur) => ({
      ...cur,
      items: cur.items.filter((_, i) => i !== index),
    }));
  };

  const addItem = () => {
    setDraft((cur) => ({
      ...cur,
      items: [
        ...cur.items,
        {
          serviceId: "manual",
          serviceName: "Item baru",
          qty: 1,
          unitPrice: 0,
        },
      ],
    }));
  };

  const saveInvoice = () => {
    if (!draft.clientName.trim() || !draft.items.length) return;

    addInvoice({
      id: "",
      number: draft.draftNumber,
      quoteId: draft.quoteId,
      clientName: draft.clientName.trim(),
      clientCompany: draft.clientCompany.trim(),
      clientAddress: draft.clientAddress.trim(),
      dueDate: draft.dueDate,
      bankName: draft.bankName.trim(),
      bankAccount: draft.bankAccount.trim(),
      bankHolder: draft.bankHolder.trim(),
      ewallets: draft.ewallets.trim(),
      items: draft.items.map((item) => ({ ...item })),
      discount: Math.max(0, draft.discount),
      discountType: draft.discountType,
      taxRate: Math.max(0, draft.taxRate),
      createdAt: draft.createdAt,
      status: "draft",
    });

    setDraft(blankDraft(invoiceCounter + 1));
  };

  const exportPdf = () => {
    const doc = new jsPDF({ unit: "mm", format: "a4" });
    const pageW = doc.internal.pageSize.getWidth();
    const pageH = doc.internal.pageSize.getHeight();
    const left = 14;
    const right = 14;
    const contentW = pageW - left - right;
    const accent: [number, number, number] = [123, 30, 43];
    const muted: [number, number, number] = [120, 120, 130];

    const drawHeader = () => {
      doc.setFillColor(...accent);
      doc.rect(left, 12, 18, 4, "F");
      doc.setTextColor(20, 20, 24);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(18);
      doc.text("INVOICE", left, 24);

      doc.setTextColor(...muted);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.text(profile.name || "Kontrak", left, 30);
      doc.text(profile.title || "Freelancer", left, 35);

      doc.setTextColor(20, 20, 24);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);
      doc.text(previewInvoice.number, pageW - right, 24, { align: "right" });

      doc.setDrawColor(220, 220, 224);
      doc.line(left, 40, pageW - right, 40);
    };

    const drawItemHeader = (topY: number) => {
      doc.setFillColor(24, 24, 27);
      doc.rect(left, topY, contentW, 8, "F");
      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.5);
      doc.text("ITEM", left + 2, topY + 5.5);
      doc.text("QTY", left + 106, topY + 5.5);
      doc.text("PRICE", left + 128, topY + 5.5);
      doc.text("AMOUNT", pageW - right - 2, topY + 5.5, { align: "right" });
      doc.setTextColor(20, 20, 24);
    };

    const ensureSpace = (needed: number, y: number, onNewPage?: () => number) => {
      if (y + needed <= pageH - 16) return y;
      doc.addPage();
      return onNewPage ? onNewPage() : 16;
    };

    let y = 12;
    drawHeader();
    y = 48;

    const pushLabelValue = (label: string, value: string, x: number, yy: number, width = 60) => {
      doc.setTextColor(...muted);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.5);
      doc.text(label, x, yy);
      doc.setTextColor(20, 20, 24);
      doc.setFont("helvetica", "normal");
      const wrapped = doc.splitTextToSize(value || "-", width);
      doc.text(wrapped, x, yy + 5);
      return yy + 5 + wrapped.length * 4.5;
    };

    doc.setFontSize(9);
    y = pushLabelValue("BILL TO", draft.clientName || "Nama klien", left, y, 90) + 2;
    if (draft.clientCompany) y = pushLabelValue("COMPANY", draft.clientCompany, left, y, 90) + 2;
    if (draft.clientAddress) y = pushLabelValue("ADDRESS", draft.clientAddress, left, y, 90) + 2;

    y = 48;
    y = pushLabelValue("DUE DATE", fmtDate(draft.dueDate), pageW / 2 + 8, y, 60) + 2;
    y = pushLabelValue("PENAWARAN", selectedQuote?.name || "Manual invoice", pageW / 2 + 8, y, 60) + 2;
    y = pushLabelValue("STATUS", statusLabel[draft.status], pageW / 2 + 8, y, 60) + 2;

    y = Math.max(y, 74);
    doc.setFillColor(24, 24, 27);
    doc.rect(left, y, contentW, 8, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);
    doc.text("ITEM", left + 2, y + 5.5);
    doc.text("QTY", left + 106, y + 5.5);
    doc.text("PRICE", left + 128, y + 5.5);
    doc.text("AMOUNT", pageW - right - 2, y + 5.5, { align: "right" });

    y += 12;
    doc.setTextColor(20, 20, 24);
    doc.setFont("helvetica", "normal");
    draft.items.forEach((item, index) => {
      const amount = item.qty * item.unitPrice;
      const wrapped = doc.splitTextToSize(item.serviceName, 95);
      const rowH = Math.max(8, wrapped.length * 4.6 + 2);
      y = ensureSpace(rowH + 2, y, () => {
        drawHeader();
        drawItemHeader(46);
        return 58;
      });
      doc.setDrawColor(228, 228, 231);
      doc.line(left, y + rowH + 1, pageW - right, y + rowH + 1);
      doc.setFont("helvetica", "bold");
      doc.text(wrapped, left + 2, y + 4.5);
      doc.setFont("helvetica", "normal");
      doc.text(String(item.qty), left + 107, y + 4.5);
      doc.text(f(item.unitPrice), left + 128, y + 4.5);
      doc.text(f(amount), pageW - right - 2, y + 4.5, { align: "right" });
      if (item.serviceId && item.serviceId !== "manual") {
        doc.setTextColor(...muted);
        doc.setFontSize(7.5);
        doc.text(`Ref ${index + 1}`, left + 2, y + rowH - 1);
        doc.setTextColor(20, 20, 24);
        doc.setFontSize(9);
      }
      y += rowH + 2;
    });

    y += 4;
    const summaryX = pageW - right - 70;
    const row = (label: string, value: string, isTotal = false) => {
      y = ensureSpace(isTotal ? 10 : 8, y, () => {
        drawHeader();
        return 48;
      });
      doc.setTextColor(...(isTotal ? accent : muted));
      doc.setFont("helvetica", isTotal ? "bold" : "normal");
      doc.setFontSize(isTotal ? 10 : 8.5);
      doc.text(label, summaryX, y);
      doc.text(value, pageW - right, y, { align: "right" });
      y += isTotal ? 6 : 5;
    };

    row("SUBTOTAL", f(numbers.subtotal));
    row(`DISKON ${draft.discountType === "%" ? `(${draft.discount}%)` : ""}`.trim(), f(numbers.discountValue));
    row(`PAJAK ${draft.taxRate}%`, f(numbers.taxValue));
    y += 1;
    row("TOTAL", f(numbers.total), true);

    y += 6;
    y = ensureSpace(26, y, () => {
      drawHeader();
      return 48;
    });
    doc.setDrawColor(220, 220, 224);
    doc.line(left, y, pageW - right, y);
    y += 6;
    doc.setTextColor(...muted);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);
    doc.text("PAYMENT DETAILS", left, y);
    y += 5;
    doc.setFont("helvetica", "normal");
    doc.setTextColor(20, 20, 24);
    doc.text(`Bank: ${draft.bankName || "-"}`, left, y);
    y += 5;
    doc.text(`Account: ${draft.bankAccount || "-"}`, left, y);
    y += 5;
    doc.text(`Holder: ${draft.bankHolder || "-"}`, left, y);
    y += 5;
    const ew = doc.splitTextToSize(`E-wallets: ${draft.ewallets || "-"}`, contentW);
    doc.text(ew, left, y);

    doc.save(`${previewInvoice.number.replace(/\s+/g, "_")}.pdf`);
  };

  const toggleStatus = (invoice: Invoice) => {
    const next = invoice.status === "draft" ? "sent" : invoice.status === "sent" ? "paid" : "draft";
    updateInvoice(invoice.id, { status: next });
  };

  if (!mounted) {
    return (
      <div className="note" role="status">
        Memuat data invoice…
      </div>
    );
  }

  const canSave = draft.clientName.trim().length > 0 && draft.items.length > 0;
  const invoiceTotal = (inv: Invoice) => {
    const subtotal = inv.items.reduce((sum, item) => sum + item.qty * item.unitPrice, 0);
    const discountValue =
      inv.discountType === "%"
        ? subtotal * (Math.max(0, inv.discount) / 100)
        : Math.min(Math.max(0, inv.discount), subtotal);
    const taxable = Math.max(0, subtotal - discountValue);
    return Math.max(0, taxable + taxable * (Math.max(0, inv.taxRate) / 100));
  };

  return (
    <>
      <section className="clause">
        <span className="clause-no">Pasal 3</span>
        <div className="clause-body">
          <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem", alignItems: "baseline", justifyContent: "space-between" }}>
            <h1 className="page-title">Invoice</h1>
            <p className="mono" style={{ fontSize: "0.9375rem" }}>
              Nomor berikutnya: <span style={{ color: "var(--seal)", fontWeight: 600 }}>{nextInvoiceNumber(invoiceCounter)}</span>
            </p>
          </div>
          <p className="lede">Terbitkan invoice dari penawaran tersimpan, periksa pratinjau, lalu ekspor PDF.</p>
        </div>
      </section>

      <section className="clause">
        <span className="clause-no">Pasal 3.1</span>
        <div className="clause-body">
          <h2 className="clause-title">Sumber penawaran</h2>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem", alignItems: "flex-end" }}>
            <div style={{ flex: "1 1 16rem" }}>
              <label className="label" htmlFor="quote-src">Pilih penawaran untuk mengisi item, diskon, dan pajak ({quotes.length} tersimpan)</label>
              <select id="quote-src" className="select" value={draft.quoteId} onChange={(e) => handleQuoteChange(e.target.value)}>
                <option value="">Invoice manual</option>
                {quotes.map((quote) => (
                  <option key={quote.id} value={quote.id}>
                    {quote.name} · {quote.items.length} item
                  </option>
                ))}
              </select>
            </div>
            <button type="button" onClick={() => setDraft(blankDraft(invoiceCounter))} className="btn">
              Kosongkan draf
            </button>
          </div>
          {selectedQuote ? (
            <div className="note note-seal">
              Memakai penawaran: <strong>{selectedQuote.name}</strong>
            </div>
          ) : (
            <div className="note">
              {quotes.length > 0
                ? "Belum ada penawaran dipilih. Isi invoice secara manual atau pilih penawaran tersimpan."
                : "Belum ada penawaran tersimpan. Invoice manual tetap bisa dibuat, item ditambahkan sendiri."}
            </div>
          )}
        </div>
      </section>

      <section className="clause">
        <span className="clause-no">Pasal 3.2</span>
        <div className="clause-body">
          <h2 className="clause-title">Klien</h2>
          <div className="grid-fields">
            <div>
              <label className="label" htmlFor="c-name">Nama klien</label>
              <input id="c-name" className="field" placeholder="mis. Raka Pratama" value={draft.clientName} onChange={(e) => setDraft((cur) => ({ ...cur, clientName: e.target.value }))} />
            </div>
            <div>
              <label className="label" htmlFor="c-co">Nama perusahaan</label>
              <input id="c-co" className="field" placeholder="mis. PT Toko Anyar" value={draft.clientCompany} onChange={(e) => setDraft((cur) => ({ ...cur, clientCompany: e.target.value }))} />
            </div>
          </div>
          <div>
            <label className="label" htmlFor="c-addr">Alamat klien</label>
            <textarea id="c-addr" className="field" rows={3} value={draft.clientAddress} onChange={(e) => setDraft((cur) => ({ ...cur, clientAddress: e.target.value }))} />
          </div>
        </div>
      </section>

      <section className="clause">
        <span className="clause-no">Pasal 3.3</span>
        <div className="clause-body">
          <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem", alignItems: "center", justifyContent: "space-between" }}>
            <h2 className="clause-title">Rincian item</h2>
            <button type="button" onClick={addItem} className="btn">
              <Plus size={18} /> Tambah item
            </button>
          </div>
          {draft.items.length === 0 ? (
            <div className="note">Belum ada item. Pilih penawaran tersimpan atau tambahkan item manual.</div>
          ) : (
            <div style={{ display: "grid", gap: "1.5rem" }}>
              {draft.items.map((item, index) => (
                <div key={`${item.serviceId}-${index}`} style={{ display: "grid", gap: "1rem", paddingTop: "1.25rem", borderTop: "1px solid var(--rule-soft)" }}>
                  <div>
                    <label className="label" htmlFor={`i-name-${index}`}>Item {String(index + 1).padStart(2, "0")}</label>
                    <input id={`i-name-${index}`} className="field" value={item.serviceName} onChange={(e) => updateItem(index, { serviceName: e.target.value })} />
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem", alignItems: "flex-end" }}>
                    <div style={{ flex: "0 1 6rem" }}>
                      <label className="label" htmlFor={`i-qty-${index}`}>Jumlah</label>
                      <input id={`i-qty-${index}`} className="field" type="number" min={0} value={item.qty} onChange={(e) => updateItem(index, { qty: Number(e.target.value) || 0 })} />
                    </div>
                    <div style={{ flex: "1 1 9rem" }}>
                      <label className="label" htmlFor={`i-price-${index}`}>Harga per unit (Rp)</label>
                      <input id={`i-price-${index}`} className="field" type="number" min={0} value={item.unitPrice} onChange={(e) => updateItem(index, { unitPrice: Number(e.target.value) || 0 })} />
                    </div>
                    <div style={{ flex: "1 1 9rem", textAlign: "right" }}>
                      <span className="label">Jumlah harga</span>
                      <span className="price" style={{ fontWeight: 600, display: "block", minHeight: 44, lineHeight: "44px" }}>{f(item.qty * item.unitPrice)}</span>
                    </div>
                    <button type="button" onClick={() => removeItem(index)} className="btn btn-icon btn-danger" aria-label={`Hapus item ${item.serviceName}`}>
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="clause">
        <span className="clause-no">Pasal 3.4</span>
        <div className="clause-body">
          <h2 className="clause-title">Diskon, pajak, dan jatuh tempo</h2>
          <div className="grid-fields">
            <div>
              <label className="label" htmlFor="d-val">Diskon</label>
              <input id="d-val" className="field" type="number" min={0} value={draft.discount} onChange={(e) => setDraft((cur) => ({ ...cur, discount: Number(e.target.value) || 0 }))} />
            </div>
            <div>
              <label className="label" htmlFor="d-type">Jenis diskon</label>
              <select id="d-type" className="select" value={draft.discountType} onChange={(e) => setDraft((cur) => ({ ...cur, discountType: e.target.value as "%" | "fixed" }))}>
                <option value="%">Persen (%)</option>
                <option value="fixed">Nominal</option>
              </select>
            </div>
            <div>
              <label className="label" htmlFor="d-tax">Pajak (%)</label>
              <input id="d-tax" className="field" type="number" min={0} value={draft.taxRate} onChange={(e) => setDraft((cur) => ({ ...cur, taxRate: Number(e.target.value) || 0 }))} />
            </div>
            <div>
              <label className="label" htmlFor="d-due">Jatuh tempo</label>
              <input id="d-due" className="field" type="date" value={draft.dueDate} onChange={(e) => setDraft((cur) => ({ ...cur, dueDate: e.target.value }))} />
            </div>
          </div>
        </div>
      </section>

      <section className="clause">
        <span className="clause-no">Pasal 3.5</span>
        <div className="clause-body">
          <h2 className="clause-title">Rekening pembayaran</h2>
          <div className="grid-fields">
            <div>
              <label className="label" htmlFor="b-name">Nama bank</label>
              <input id="b-name" className="field" placeholder="mis. BCA" value={draft.bankName} onChange={(e) => setDraft((cur) => ({ ...cur, bankName: e.target.value }))} />
            </div>
            <div>
              <label className="label" htmlFor="b-acc">Nomor rekening</label>
              <input id="b-acc" className="field" placeholder="mis. 8830214795" inputMode="numeric" value={draft.bankAccount} onChange={(e) => setDraft((cur) => ({ ...cur, bankAccount: e.target.value }))} />
            </div>
            <div>
              <label className="label" htmlFor="b-holder">Nama pemilik rekening</label>
              <input id="b-holder" className="field" value={draft.bankHolder} onChange={(e) => setDraft((cur) => ({ ...cur, bankHolder: e.target.value }))} />
            </div>
            <div>
              <label className="label" htmlFor="b-ew">E-wallet (OVO, DANA, GoPay)</label>
              <input id="b-ew" className="field" value={draft.ewallets} onChange={(e) => setDraft((cur) => ({ ...cur, ewallets: e.target.value }))} />
            </div>
          </div>
        </div>
      </section>

      <section className="clause">
        <span className="clause-no">Pasal 4</span>
        <div className="clause-body">
          <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem", alignItems: "center", justifyContent: "space-between" }}>
            <h2 className="clause-title">Pratinjau dokumen</h2>
            <button type="button" onClick={() => setCollapsedPreview((v) => !v)} aria-expanded={!collapsedPreview} className="btn">
              {collapsedPreview ? <ChevronRight size={18} /> : <ChevronDown size={18} />}
              {collapsedPreview ? "Buka" : "Tutup"}
            </button>
          </div>

          {!collapsedPreview && (
            <div className="page-preview">
              <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: "1rem", borderBottom: "2px solid var(--ink)", paddingBottom: "1rem" }}>
                <div>
                  <p className="clause-title">{profile.name || "Nama bisnis Anda"}</p>
                  <p style={{ color: "var(--muted)" }}>{profile.title || "Isi profil di halaman Tarif"}</p>
                </div>
                <div style={{ textAlign: "right" }}>
                  <p className="label" style={{ marginBottom: 0 }}>No. invoice</p>
                  <p className="mono" style={{ color: "var(--seal)", fontWeight: 600 }}>{previewInvoice.number}</p>
                </div>
              </div>

              <div className="grid-fields">
                <div>
                  <p className="label">Ditagihkan kepada</p>
                  <p style={{ fontWeight: 600 }}>{draft.clientName || "Nama klien"}</p>
                  <p style={{ color: "var(--muted)" }}>{draft.clientCompany || "Nama perusahaan"}</p>
                  <p style={{ whiteSpace: "pre-wrap" }}>{draft.clientAddress || "Alamat klien"}</p>
                </div>
                <div className="mono" style={{ fontSize: "0.9375rem", lineHeight: 1.7 }}>
                  <div>Penawaran: {selectedQuote?.name || "Invoice manual"}</div>
                  <div>Jatuh tempo: {fmtDate(draft.dueDate)}</div>
                  <div>Status: {statusLabel[draft.status]}</div>
                  <div>Tanggal: {fmtDate(toISODate(new Date(draft.createdAt)))}</div>
                </div>
              </div>

              <div style={{ overflowX: "auto" }}>
                <table className="ledger">
                  <thead>
                    <tr>
                      <th scope="col">Item</th>
                      <th scope="col" className="num">Jml</th>
                      <th scope="col" className="num">Harga</th>
                      <th scope="col" className="num">Jumlah</th>
                    </tr>
                  </thead>
                  <tbody>
                    {draft.items.length === 0 ? (
                      <tr><td colSpan={4} style={{ color: "var(--muted)" }}>Belum ada item.</td></tr>
                    ) : (
                      draft.items.map((item, index) => (
                        <tr key={`${item.serviceId}-${index}`}>
                          <td>{item.serviceName}</td>
                          <td className="num price">{item.qty}</td>
                          <td className="num price">{f(item.unitPrice)}</td>
                          <td className="num price">{f(item.qty * item.unitPrice)}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              <div className="grid-fields" style={{ alignItems: "start" }}>
                <div>
                  <p className="label">Pembayaran</p>
                  <div style={{ lineHeight: 1.7 }}>
                    <div>Bank: {draft.bankName || "-"}</div>
                    <div>Rekening: {draft.bankAccount || "-"}</div>
                    <div>Atas nama: {draft.bankHolder || "-"}</div>
                    <div>E-wallet: {draft.ewallets || "-"}</div>
                  </div>
                </div>
                <div className="recap" style={{ width: "100%" }}>
                  <div className="recap-line"><span>Subtotal</span><span className="price">{f(numbers.subtotal)}</span></div>
                  <div className="recap-line"><span>Diskon</span><span className="price">{f(numbers.discountValue)}</span></div>
                  <div className="recap-line"><span>Pajak</span><span className="price">{f(numbers.taxValue)}</span></div>
                  <div className="recap-total"><span>Total</span><span className="price">{f(numbers.total)}</span></div>
                </div>
              </div>
            </div>
          )}

          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", justifyContent: "flex-end" }}>
            <button type="button" onClick={exportPdf} disabled={!canSave} className="btn">
              <FileDown size={18} /> Ekspor PDF
            </button>
            <button type="button" onClick={saveInvoice} disabled={!canSave} className="btn btn-seal">
              Simpan invoice
            </button>
          </div>
          {!canSave && (
            <p className="note">Isi nama klien dan minimal satu item untuk menyimpan atau mengekspor.</p>
          )}
        </div>
      </section>

      <section className="clause">
        <span className="clause-no">Pasal 5</span>
        <div className="clause-body" style={{ gap: "0.75rem" }}>
          <div>
            <h2 className="clause-title">Invoice tersimpan</h2>
            <p style={{ color: "var(--muted)" }}>{invoices.length} tersimpan. Ketuk status untuk berganti: draf, terkirim, lunas.</p>
          </div>
          {invoices.length === 0 ? (
            <div className="note">Belum ada invoice tersimpan. Simpan draf pertama Anda untuk muncul di sini.</div>
          ) : (
            <div>
              {invoices
                .slice()
                .reverse()
                .map((invoice) => (
                  <div key={invoice.id} className="row" style={{ gridTemplateColumns: "1fr", rowGap: "0.75rem", padding: "1.1rem 0" }}>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", alignItems: "center", justifyContent: "space-between" }}>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", alignItems: "center" }}>
                        <span className="mono" style={{ fontWeight: 600 }}>{invoice.number}</span>
                        <button type="button" onClick={() => toggleStatus(invoice)} className={`status ${statusTone[invoice.status]}`}>
                          {statusLabel[invoice.status]}
                        </button>
                      </div>
                      <span className="price" style={{ fontWeight: 600 }}>{f(invoiceTotal(invoice))}</span>
                    </div>
                    <p style={{ color: "var(--muted)" }}>
                      {invoice.clientName || "Nama klien"}
                      {invoice.clientCompany ? `, ${invoice.clientCompany}` : ""} · Jatuh tempo {fmtDate(invoice.dueDate)}
                    </p>
                    <div style={{ display: "flex", gap: "0.5rem" }}>
                      <button
                        type="button"
                        onClick={() => setDraft({
                          quoteId: invoice.quoteId,
                          clientName: invoice.clientName,
                          clientCompany: invoice.clientCompany,
                          clientAddress: invoice.clientAddress,
                          dueDate: invoice.dueDate,
                          bankName: invoice.bankName,
                          bankAccount: invoice.bankAccount,
                          bankHolder: invoice.bankHolder,
                          ewallets: invoice.ewallets,
                          discount: invoice.discount,
                          discountType: invoice.discountType,
                          taxRate: invoice.taxRate,
                          items: invoice.items.map((item) => ({ ...item })),
                          createdAt: invoice.createdAt,
                          status: invoice.status,
                          draftNumber: invoice.number,
                        })}
                        className="btn"
                      >
                        Buka
                      </button>
                      <button type="button" onClick={() => removeInvoice(invoice.id)} className="btn btn-icon btn-danger" aria-label={`Hapus invoice ${invoice.number}`}>
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
