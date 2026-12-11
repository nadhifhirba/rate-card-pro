"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { jsPDF } from "jspdf";
import { ChevronDown, ChevronRight, FileDown, Plus } from "@/components/icons";
import { Dock } from "@/components/dock";
import { ConfirmDelete } from "@/components/confirm-delete";
import { MAX_PRICE, MAX_QTY, rp, fmtDate, localISO } from "@/lib/format";
import { useStore } from "@/lib/store";
import type { Invoice, Quote } from "@/lib/store";

const f = rp;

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

const toISODate = localISO;
const defaultDueDate = () => {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + 7);
  return toISODate(d);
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
  const [clientTouchedState, setClientTouchedState] = useState(false);
  const autoPicked = useRef(false);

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

  useEffect(() => {
    if (!mounted || autoPicked.current) return;
    autoPicked.current = true;
    if (!isPristine || quotes.length === 0) return;
    const latest = quotes.reduce((a, b) => (b.createdAt > a.createdAt ? b : a));
    handleQuoteChange(latest.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mounted]);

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
    row(`PPN ${draft.taxRate}%`, f(numbers.taxValue));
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

  const numField = (raw: number, opts: { label: string; max: number; allowZero?: boolean; integer?: boolean }): string => {
    const cap = opts.label[0].toUpperCase() + opts.label.slice(1);
    if (!Number.isFinite(raw)) return `${cap} harus berupa angka.`;
    if (raw < 0) return `${cap} tidak boleh negatif.`;
    if (raw === 0 && !opts.allowZero) return `${cap} harus lebih dari 0.`;
    if (opts.integer && !Number.isInteger(raw)) return `${cap} harus bilangan bulat.`;
    if (raw > opts.max) return `${cap} maksimal ${opts.max.toLocaleString("id-ID")}.`;
    return "";
  };

  if (!mounted) {
    return (
      <div className="note" role="status">
        Memuat data invoice…
      </div>
    );
  }

  const clientErr = draft.clientName.trim() === "" ? "Isi nama klien." : "";
  const itemsErr = draft.items.length === 0 ? "Tambahkan minimal satu item." : "";
  const itemErrs = draft.items.map((it) => ({
    name: it.serviceName.trim() === "" ? "Isi nama item." : "",
    qty: numField(it.qty, { label: "kuantitas", max: MAX_QTY, integer: true }),
    price: numField(it.unitPrice, { label: "harga satuan", max: MAX_PRICE }),
  }));
  const itemsBad = itemErrs.some((e) => e.name || e.qty || e.price);
  const discountErr = numField(draft.discount, { label: "diskon", max: draft.discountType === "%" ? 100 : MAX_PRICE, allowZero: true });
  const discountOver = draft.discountType === "fixed" && draft.discount > numbers.subtotal && numbers.subtotal > 0;
  const taxErr = numField(draft.taxRate, { label: "PPN", max: 100, allowZero: true });
  const dueErr = !draft.dueDate ? "Isi tanggal jatuh tempo." : "";
  const saveReason = clientErr
    ? "isi nama klien."
    : itemsErr
      ? "tambahkan minimal satu item."
      : itemsBad
        ? "perbaiki item yang salah."
        : discountErr || discountOver
          ? "perbaiki diskon."
          : taxErr
            ? "perbaiki PPN."
            : dueErr
              ? "isi tanggal jatuh tempo."
              : "";
  const canSave = saveReason === "";
  const clientTouched = clientTouchedState;
  const setClientTouched = setClientTouchedState;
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
      <header className="band band-page">
        <div className="band-inner">
          <h1 className="display">
            <span className="line-mask"><span className="line-rise">Invoice</span></span>
          </h1>
          <p className="band-lede fade-in">
            Terbitkan invoice dari penawaran, lalu periksa pratinjau <span className="at-wide">di samping formulir</span><span className="at-narrow">di bawah formulir</span>. Nomor berikutnya&nbsp;{nextInvoiceNumber(invoiceCounter)}.
          </p>
        </div>
      </header>

      <div className="page">
      <div className="split">
      <div className="split-form">
      <section className="clause">
        <span className="clause-no">Pasal 3.1</span>
        <div className="clause-body">
          <h2 className="mid">Sumber penawaran</h2>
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
            <ConfirmDelete name="draf invoice" label="Kosongkan" question="Kosongkan seluruh isian draf?" disabled={isPristine} onConfirm={() => setDraft(blankDraft(invoiceCounter))} />
          </div>
          {selectedQuote ? (
            <div className="note note-seal">
              <p>
                {quotes.length > 1 && quotes.every((q) => q.createdAt <= selectedQuote.createdAt) ? "Memakai penawaran terbaru: " : "Memakai penawaran: "}
                <strong>{selectedQuote.name}</strong>
              </p>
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
          <h2 className="mid">Klien</h2>
          <div className="grid-fields">
            <div>
              <label className="label" htmlFor="c-name">Nama klien<span className="req">wajib</span></label>
              <input id="c-name" className="field" placeholder="mis. Raka Pratama" value={draft.clientName} aria-invalid={clientTouched && !!clientErr} aria-describedby="c-name-err" onBlur={() => setClientTouched(true)} onChange={(e) => setDraft((cur) => ({ ...cur, clientName: e.target.value }))} />
              {clientTouched && clientErr && <p id="c-name-err" className="field-error">{clientErr}</p>}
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
            <h2 className="mid">Rincian item<span className="req">minimal satu</span></h2>
            {draft.items.length > 0 && (
              <button type="button" onClick={addItem} className="btn">
                <Plus size={18} /> Tambah item
              </button>
            )}
          </div>
          {draft.items.length === 0 ? (
            <div className="note"><p>Belum ada item. Pilih penawaran tersimpan di Pasal 3.1 atau tambah item sendiri.</p><button type="button" onClick={addItem} className="btn btn-primary"><Plus size={18} /> Tambah item</button></div>
          ) : (
            <div style={{ display: "grid", gap: "1.5rem" }}>
              {draft.items.map((item, index) => {
                const e = itemErrs[index];
                return (
                  <div key={index} className="item-block">
                    <div>
                      <label className="label" htmlFor={`i-name-${index}`}>Item {String(index + 1).padStart(2, "0")}</label>
                      <input id={`i-name-${index}`} className="field" value={item.serviceName} aria-invalid={!!e.name} aria-describedby={`i-name-err-${index}`} onChange={(ev) => updateItem(index, { serviceName: ev.target.value })} />
                      {e.name && <p id={`i-name-err-${index}`} className="field-error">{e.name}</p>}
                    </div>
                    <div className="item-line">
                      <div style={{ flex: "0 1 7rem" }}>
                        <label className="label" htmlFor={`i-qty-${index}`}>Kuantitas</label>
                        <input id={`i-qty-${index}`} className="field" inputMode="numeric" defaultValue={String(item.qty)} key={`${draft.draftNumber}-${draft.quoteId}-${index}-q`} aria-invalid={!!e.qty} aria-describedby={`i-qty-err-${index}`} onChange={(ev) => updateItem(index, { qty: ev.target.value.trim() === "" ? 0 : Number(ev.target.value) })} />
                        {e.qty && <p id={`i-qty-err-${index}`} className="field-error">{e.qty}</p>}
                      </div>
                      <div style={{ flex: "1 1 10rem" }}>
                        <label className="label" htmlFor={`i-price-${index}`}>Harga satuan (Rp)</label>
                        <input id={`i-price-${index}`} className="field" inputMode="numeric" defaultValue={String(item.unitPrice)} key={`${draft.draftNumber}-${draft.quoteId}-${index}-p`} aria-invalid={!!e.price} aria-describedby={`i-price-err-${index}`} onChange={(ev) => updateItem(index, { unitPrice: ev.target.value.trim() === "" ? 0 : Number(ev.target.value) })} />
                        {e.price && <p id={`i-price-err-${index}`} className="field-error">{e.price}</p>}
                      </div>
                      <div className="item-amount" style={{ flex: "1 1 9rem" }}>
                        <span className="label">Jumlah harga</span>
                        <span className="item-amount-value">{f(Number.isFinite(item.qty * item.unitPrice) ? item.qty * item.unitPrice : 0)}</span>
                      </div>
                      <div style={{ paddingTop: "1.9rem" }}>
                        <ConfirmDelete name={item.serviceName || `item ${index + 1}`} onConfirm={() => removeItem(index)} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <section className="clause">
        <span className="clause-no">Pasal 3.4</span>
        <div className="clause-body">
          <h2 className="mid">Diskon, pajak, dan jatuh tempo</h2>
          <div className="grid-fields">
            <div>
              <label className="label" htmlFor="d-val">Diskon</label>
              <input id="d-val" className="field" inputMode="decimal" defaultValue={String(draft.discount)} key={`${draft.draftNumber}-${draft.quoteId}-d`} aria-invalid={!!discountErr || discountOver} aria-describedby="d-val-err" onChange={(e) => setDraft((cur) => ({ ...cur, discount: e.target.value.trim() === "" ? 0 : Number(e.target.value) }))} />
              {(discountErr || discountOver) && <p id="d-val-err" className="field-error">{discountErr || "Diskon nominal melebihi subtotal."}</p>}
            </div>
            <div>
              <label className="label" htmlFor="d-type">Jenis diskon</label>
              <select id="d-type" className="select" value={draft.discountType} onChange={(e) => setDraft((cur) => ({ ...cur, discountType: e.target.value as "%" | "fixed" }))}>
                <option value="%">Persen (%)</option>
                <option value="fixed">Nominal (Rp)</option>
              </select>
            </div>
            <div>
              <label className="label" htmlFor="d-tax">PPN (%)</label>
              <input id="d-tax" className="field" inputMode="decimal" defaultValue={String(draft.taxRate)} key={`${draft.draftNumber}-${draft.quoteId}-t`} aria-invalid={!!taxErr} aria-describedby="d-tax-err" onChange={(e) => setDraft((cur) => ({ ...cur, taxRate: e.target.value.trim() === "" ? 0 : Number(e.target.value) }))} />
              {taxErr ? <p id="d-tax-err" className="field-error">{taxErr}</p> : <p className="hint">Tarif PPN umum saat ini 11%.</p>}
            </div>
            <div>
              <label className="label" htmlFor="d-due">Jatuh tempo<span className="req">wajib</span></label>
              <input id="d-due" className="field" type="date" value={draft.dueDate} aria-invalid={!!dueErr} aria-describedby="d-due-err" onChange={(e) => setDraft((cur) => ({ ...cur, dueDate: e.target.value }))} />
              {dueErr && <p id="d-due-err" className="field-error">{dueErr}</p>}
            </div>
          </div>
        </div>
      </section>

      <section className="clause">
        <span className="clause-no">Pasal 3.5</span>
        <div className="clause-body">
          <h2 className="mid">Rekening pembayaran</h2>
          <p className="lede">Isi rekening bank, e-wallet, atau keduanya. Salah satu sudah cukup.</p>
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
              <input id="b-holder" className="field" placeholder="mis. Dewi Kartika" value={draft.bankHolder} onChange={(e) => setDraft((cur) => ({ ...cur, bankHolder: e.target.value }))} />
            </div>
            <div>
              <label className="label" htmlFor="b-ew">E-wallet (OVO, DANA, GoPay)</label>
              <input id="b-ew" className="field" placeholder="mis. GoPay 0812 5550 1423" value={draft.ewallets} onChange={(e) => setDraft((cur) => ({ ...cur, ewallets: e.target.value }))} />
            </div>
          </div>
        </div>
      </section>

      </div>
      <aside className="split-aside" aria-label="Pratinjau dokumen">
                <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem", alignItems: "center", justifyContent: "space-between", marginBottom: "0.75rem" }}>
                  <h2 className="mid">Pratinjau, Pasal 3.6</h2>
                  <button type="button" onClick={() => setCollapsedPreview((v) => !v)} aria-expanded={!collapsedPreview} className="btn">
                    {collapsedPreview ? <ChevronRight size={18} /> : <ChevronDown size={18} />}
                    {collapsedPreview ? "Buka" : "Tutup"}
                  </button>
                </div>
                {!collapsedPreview && (
                  <div className="paper">
                    <div className="paper-letterhead">
                      <div>
                        <p className="clause-title">{profile.name || "Nama bisnis Anda"}</p>
                        <p className="paper-sub">{profile.title || "Isi profil di halaman Kartu Tarif"}</p>
                      </div>
                      <div style={{ textAlign: "right" }}>
                        <p className="paper-kind">Invoice</p>
                        <p style={{ fontWeight: 600 }}>{previewInvoice.number}</p>
                      </div>
                    </div>
                    <div className="paper-body">
                      <div className="paper-meta">
                        <div>
                          <p className="label">Ditagihkan kepada</p>
                          <p style={{ fontWeight: 600 }}>{draft.clientName || "Nama klien"}</p>
                          <p style={{ color: "var(--muted)" }}>{draft.clientCompany || "Nama perusahaan"}</p>
                          <p style={{ whiteSpace: "pre-wrap" }}>{draft.clientAddress || "Alamat klien"}</p>
                        </div>
                        <div style={{ lineHeight: 1.7 }}>
                          <div>Penawaran: {selectedQuote?.name || "Invoice manual"}</div>
                          <div>Tanggal: {fmtDate(toISODate(new Date(draft.createdAt)))}</div>
                          <div>Jatuh tempo: {fmtDate(draft.dueDate)}</div>
                          <div>Status: {statusLabel[draft.status]}</div>
                        </div>
                      </div>
      
                      <div style={{ overflowX: "auto" }}>
                        <table className="ledger">
                          <thead>
                            <tr>
                              <th scope="col">Item</th>
                              <th scope="col" className="num">Kuantitas</th>
                              <th scope="col" className="num">Harga satuan</th>
                              <th scope="col" className="num">Jumlah harga</th>
                            </tr>
                          </thead>
                          <tbody>
                            {draft.items.length === 0 ? (
                              <tr><td colSpan={4} style={{ color: "var(--muted)" }}>Belum ada item.</td></tr>
                            ) : (
                              draft.items.map((item, index) => (
                                <tr key={index}>
                                  <td>{item.serviceName}</td>
                                  <td className="num">{item.qty}</td>
                                  <td className="num">{f(item.unitPrice)}</td>
                                  <td className="num">{f(item.qty * item.unitPrice)}</td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
                      </div>
      
                      <div className="recap" style={{ width: "100%" }}>
                        <div className="recap-line"><span>Subtotal</span><span>{f(numbers.subtotal)}</span></div>
                        <div className="recap-line"><span>Diskon {draft.discountType === "%" ? `(${draft.discount}%)` : "(nominal)"}</span><span>{numbers.discountValue > 0 ? "\u2212" : ""}{f(numbers.discountValue)}</span></div>
                        <div className="recap-line"><span>PPN ({draft.taxRate}%)</span><span>{f(numbers.taxValue)}</span></div>
                        <div className="recap-total"><span>Total</span><span>{f(numbers.total)}</span></div>
                      </div>
      
                      <div className="paper-pay">
                        <p className="label">Pembayaran</p>
                        <div>Bank: {draft.bankName || "-"}</div>
                        <div>Rekening: {draft.bankAccount || "-"}</div>
                        <div>Atas nama: {draft.bankHolder || "-"}</div>
                        <div>E-wallet: {draft.ewallets || "-"}</div>
                      </div>
                    </div>
                  </div>
                )}
              </aside>
            </div>

      <section className="clause clause-tight">
        <span className="clause-no">Pasal 3.7</span>
        <div className="clause-body" style={{ gap: "0.75rem" }}>
          <div>
            <h2 className="mid">Invoice tersimpan</h2>
            <p style={{ color: "var(--muted)" }}>{invoices.length} tersimpan. Tekan status untuk berganti: Draft, Terkirim, Lunas.</p>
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
                        <span style={{ fontWeight: 600 }}>{invoice.number}</span>
                        <button type="button" onClick={() => toggleStatus(invoice)} className={`status ${statusTone[invoice.status]}`}>
                          {statusLabel[invoice.status]}
                        </button>
                      </div>
                      <span style={{ fontWeight: 600, whiteSpace: "nowrap" }}>Total {f(invoiceTotal(invoice))}</span>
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
                      <ConfirmDelete name={invoice.number} question={`Hapus invoice ${invoice.number}?`} onConfirm={() => removeInvoice(invoice.id)} />
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>
      </section>
      </div>

      <Dock label="Total" value={f(numbers.total)} reason={canSave ? undefined : `Belum bisa disimpan atau diekspor: ${saveReason}`}>
        <button type="button" onClick={saveInvoice} disabled={!canSave} className="btn btn-light">
          Simpan invoice
        </button>
        <button type="button" onClick={exportPdf} disabled={!canSave} className="btn btn-ghost-light">
          <FileDown size={18} /> Ekspor PDF
        </button>
      </Dock>
    </>
  );
}
