"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { jsPDF } from "jspdf";
import { ChevronDown, ChevronRight, FileDown, Plus } from "@/components/icons";
import { Dock } from "@/components/dock";
import { ConfirmDelete } from "@/components/confirm-delete";
import { MAX_PRICE, MAX_QTY, rp, fmtDate, todayWIB, isoWIB, addDays, daysBetween, totals, schedule, TERMS } from "@/lib/format";
import type { Terms, Totals } from "@/lib/format";
import { MoneyInput } from "@/components/money-input";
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

const defaultDueDate = () => addDays(todayWIB(), 7);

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
  terms: "full" as Terms,
  draftNumber: nextInvoiceNumber(counter),
});

export default function InvoicePage() {
  const { profile, quotes, invoices, invoiceCounter, addInvoice, updateInvoice, removeInvoice, updateProfile } = useStore();
  const [itemTouched, setItemTouched] = useState<Record<string, boolean>>({});
  const [profileTouched, setProfileTouched] = useState(false);
  const lastGood = useRef<{ t: Totals; discount: number; discountType: "%" | "fixed"; taxRate: number } | null>(null);
  const [mounted, setMounted] = useState(false);
  const [collapsedPreview, setCollapsedPreview] = useState(false);
  const [view, setView] = useState<"form" | "preview">("form");
  const switchRef = useRef<HTMLDivElement>(null);
  const splitRef = useRef<HTMLDivElement>(null);
  const showView = (next: "form" | "preview") => {
    setView(next);
    if (next === "preview") setCollapsedPreview(false);
    requestAnimationFrame(() => {
      const sw = switchRef.current;
      const sp = splitRef.current;
      if (!sw || !sp) return;
      const target = sp.getBoundingClientRect().top + window.scrollY - sw.offsetHeight - (parseFloat(getComputedStyle(sw).top) || 0);
      if (window.scrollY > target) window.scrollTo({ top: Math.max(0, target) });
    });
  };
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

  const live = useMemo(() => totals(draft.items, draft.discount, draft.discountType, draft.taxRate), [draft.discount, draft.discountType, draft.items, draft.taxRate]);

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
          serviceName: "",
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
      terms: draft.terms,
    });

    setDraft(blankDraft(invoiceCounter + 1));
    setItemTouched({});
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
    y = pushLabelValue("DATE", fmtDate(isoWIB(draft.createdAt)), pageW / 2 + 8, y, 60) + 2;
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

    row("SUBTOTAL", f(live.subtotal));
    row(`DISKON ${draft.discountType === "%" ? `(${draft.discount}%)` : ""}`.trim(), f(live.discount));
    row(`PPN ${draft.taxRate}%`, f(live.tax));
    y += 1;
    row("TOTAL", f(live.total), true);
    if (draft.terms !== "full") {
      y += 3;
      schedule(live.total, draft.terms, draft.dueDate).forEach((part) => row(`${part.name.toUpperCase()} ${part.share}%, ${fmtDate(part.due)}`, f(part.amount)));
    }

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

  const profileErr = profile.name.trim() === "" ? "Isi nama Anda untuk kop invoice." : "";
  const clientErr = draft.clientName.trim() === "" ? "Isi nama klien." : "";
  const itemsErr = draft.items.length === 0 ? "Tambahkan minimal satu item." : "";
  const itemErrs = draft.items.map((it) => ({
    name: it.serviceName.trim() === "" ? "Isi nama item." : "",
    qty: numField(it.qty, { label: "kuantitas", max: MAX_QTY, integer: true }),
    price: numField(it.unitPrice, { label: "harga satuan", max: MAX_PRICE }),
  }));
  const itemsBad = itemErrs.some((e) => e.name || e.qty || e.price);
  const discountErr = numField(draft.discount, { label: "diskon", max: draft.discountType === "%" ? 100 : MAX_PRICE, allowZero: true });
  const discountOver = draft.discountType === "fixed" && draft.discount > live.subtotal && live.subtotal > 0;
  const taxErr = numField(draft.taxRate, { label: "PPN", max: 100, allowZero: true });
  const dueErr = !draft.dueDate ? "Isi tanggal jatuh tempo." : "";
  const saveReason = profileErr
    ? "isi nama Anda untuk kop invoice."
    : clientErr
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
  const figuresValid = !discountErr && !discountOver && !taxErr && !itemsBad;
  if (figuresValid) lastGood.current = { t: live, discount: draft.discount, discountType: draft.discountType, taxRate: draft.taxRate };
  const shown = figuresValid ? lastGood.current : lastGood.current && lastGood.current.t.subtotal === live.subtotal ? lastGood.current : null;
  const parts = shown ? schedule(shown.t.total, draft.terms, draft.dueDate) : [];
  const dueIn = daysBetween(todayWIB(), draft.dueDate);
  const clientTouched = clientTouchedState;
  const setClientTouched = setClientTouchedState;
  const invoiceTotal = (inv: Invoice) => totals(inv.items, inv.discount, inv.discountType, inv.taxRate).total;

  return (
    <>
      <header className="band band-page">
        <div className="band-inner">
          <h1 className="display">
            <span className="line-mask"><span className="line-rise">Invoice</span></span>
          </h1>
          <p className="band-lede fade-in">
            Terbitkan invoice dari penawaran, lalu periksa pratinjau <span className="at-wide">di samping formulir</span><span className="at-narrow">lewat tombol Pratinjau</span>. Nomor berikutnya&nbsp;{nextInvoiceNumber(invoiceCounter)}.
          </p>
        </div>
      </header>

      <div className="page">
      <div className="view-switch" role="group" aria-label="Tampilan halaman" ref={switchRef}>
        <button type="button" className="view-btn" aria-pressed={view === "form"} onClick={() => showView("form")}>Formulir</button>
        <button type="button" className="view-btn" aria-pressed={view === "preview"} onClick={() => showView("preview")}>
          Pratinjau{shown && shown.t.total > 0 ? <span className="view-sum">&nbsp;{f(shown.t.total)}</span> : null}
        </button>
      </div>
      <div className={`split split-view-${view}`} ref={splitRef}>
      <div className="split-form">
      <section className="clause">
        <span className="clause-no">Pasal 3.1</span>
        <div className="clause-body">
          <h2 className="mid">Kop invoice</h2>
          {!profile.name.trim() && <p className="lede">Nama Anda tampil di kepala invoice. Isian ini juga mengisi profil di Kartu Tarif.</p>}
          <div className="grid-fields">
            <div>
              <label className="label" htmlFor="k-name">Nama atau bisnis<span className="req">wajib</span></label>
              <input id="k-name" className="field" placeholder="mis. Dewi Kartika" value={profile.name} aria-invalid={profileTouched && !!profileErr} aria-describedby="k-name-err" onBlur={() => setProfileTouched(true)} onChange={(e) => updateProfile({ name: e.target.value })} />
              {profileTouched && profileErr && <p id="k-name-err" className="field-error">{profileErr}</p>}
            </div>
            <div>
              <label className="label" htmlFor="k-title">Profesi</label>
              <input id="k-title" className="field" placeholder="mis. UI/UX Designer" value={profile.title} onChange={(e) => updateProfile({ title: e.target.value })} />
            </div>
          </div>
        </div>
      </section>

      <section className="clause">
        <span className="clause-no">Pasal 3.2</span>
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
        <span className="clause-no">Pasal 3.3</span>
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
        <span className="clause-no">Pasal 3.4</span>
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
            <div className="note"><p>Belum ada item. Pilih penawaran tersimpan di Pasal 3.2 atau tambah item sendiri.</p><button type="button" onClick={addItem} className="btn btn-primary"><Plus size={18} /> Tambah item</button></div>
          ) : (
            <div style={{ display: "grid", gap: "1.5rem" }}>
              {draft.items.map((item, index) => {
                const e = itemErrs[index];
                return (
                  <div key={index} className="item-block">
                    <div>
                      <label className="label" htmlFor={`i-name-${index}`}>Item {String(index + 1).padStart(2, "0")}</label>
                      <input id={`i-name-${index}`} className="field" placeholder="mis. Revisi tambahan" value={item.serviceName} aria-invalid={!!e.name && !!itemTouched[`${index}-name`]} aria-describedby={`i-name-err-${index}`} onBlur={() => setItemTouched((t) => ({ ...t, [`${index}-name`]: true }))} onChange={(ev) => updateItem(index, { serviceName: ev.target.value })} />
                      {e.name && itemTouched[`${index}-name`] && <p id={`i-name-err-${index}`} className="field-error">{e.name}</p>}
                    </div>
                    <div className="item-line">
                      <div style={{ flex: "0 1 7rem" }}>
                        <label className="label" htmlFor={`i-qty-${index}`}>Kuantitas</label>
                        <input id={`i-qty-${index}`} className="field" inputMode="numeric" defaultValue={String(item.qty)} key={`${draft.draftNumber}-${draft.quoteId}-${index}-q`} aria-invalid={!!e.qty} aria-describedby={`i-qty-err-${index}`} onChange={(ev) => updateItem(index, { qty: ev.target.value.trim() === "" ? 0 : Number(ev.target.value) })} />
                        {e.qty && <p id={`i-qty-err-${index}`} className="field-error">{e.qty}</p>}
                      </div>
                      <div style={{ flex: "1 1 10rem" }}>
                        <label className="label" htmlFor={`i-price-${index}`}>Harga satuan</label>
                        <MoneyInput id={`i-price-${index}`} placeholder="mis. 750.000" digits={item.unitPrice ? String(item.unitPrice) : ""} aria-invalid={!!e.price && !!itemTouched[`${index}-price`]} aria-describedby={`i-price-err-${index}`} onBlur={() => setItemTouched((t) => ({ ...t, [`${index}-price`]: true }))} onDigits={(d) => updateItem(index, { unitPrice: d === "" ? 0 : Number(d) })} />
                        {e.price && itemTouched[`${index}-price`] && <p id={`i-price-err-${index}`} className="field-error">{e.price}</p>}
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
        <span className="clause-no">Pasal 3.5</span>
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
              {dueErr ? <p id="d-due-err" className="field-error">{dueErr}</p> : <p className="hint">{fmtDate(draft.dueDate)}, {dueIn === 0 ? "hari ini" : dueIn > 0 ? `${dueIn} hari dari hari ini` : `lewat ${-dueIn} hari`}.</p>}
            </div>
          </div>
        </div>
      </section>

      <section className="clause">
        <span className="clause-no">Pasal 3.6</span>
        <div className="clause-body">
          <h2 className="mid">Termin pembayaran</h2>
          <p className="lede">Bagi tagihan jadi uang muka dan pelunasan. Termin pertama jatuh tempo pada tanggal di Pasal&nbsp;3.5, termin berikutnya tiap 14&nbsp;hari.</p>
          <div className="terms" role="radiogroup" aria-label="Termin pembayaran">
            {TERMS.map((t) => (
              <button key={t.id} type="button" role="radio" aria-checked={draft.terms === t.id} className="term" onClick={() => setDraft((cur) => ({ ...cur, terms: t.id }))}>
                <span className="term-name">{t.label}</span>
                <span className="term-bar" aria-hidden="true">
                  {t.parts.map((part) => <span key={part.name} style={{ flexGrow: part.share }} />)}
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="clause">
        <span className="clause-no">Pasal 3.7</span>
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
                  <h2 className="mid">Pratinjau, Pasal 3.8</h2>
                  <button type="button" onClick={() => setCollapsedPreview((v) => !v)} aria-expanded={!collapsedPreview} className="btn at-wide-flex">
                    {collapsedPreview ? <ChevronRight size={18} /> : <ChevronDown size={18} />}
                    {collapsedPreview ? "Buka" : "Tutup"}
                  </button>
                </div>
                {!collapsedPreview && (
                  <div className="paper">
                    <div className="paper-letterhead">
                      <div>
                        {profile.name.trim() ? (
                          <p className="clause-title">{profile.name}</p>
                        ) : (
                          <a href="#k-name" className="paper-ask">Isi nama Anda di Pasal 3.1</a>
                        )}
                        {profile.title && <p className="paper-sub">{profile.title}</p>}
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
                          {draft.clientName.trim() ? <p style={{ fontWeight: 600 }}>{draft.clientName}</p> : <p className="paper-empty">Nama klien belum diisi</p>}
                          {draft.clientCompany && <p style={{ color: "var(--muted)" }}>{draft.clientCompany}</p>}
                          {draft.clientAddress && <p style={{ whiteSpace: "pre-wrap" }}>{draft.clientAddress}</p>}
                        </div>
                        <div style={{ lineHeight: 1.7 }}>
                          <div>Penawaran: {selectedQuote?.name || "Invoice manual"}</div>
                          <div>Tanggal: {fmtDate(isoWIB(draft.createdAt))}</div>
                          <div>Jatuh tempo: {fmtDate(draft.dueDate)}</div>
                          <div>Status: {statusLabel[draft.status]}</div>
                        </div>
                      </div>
      
                      <table className="ledger ledger-paper">
                        <thead>
                          <tr>
                            <th scope="col">Item</th>
                            <th scope="col" className="num">Jumlah harga</th>
                          </tr>
                        </thead>
                        <tbody>
                          {draft.items.length === 0 ? (
                            <tr><td colSpan={2} className="paper-empty">Belum ada item.</td></tr>
                          ) : (
                            draft.items.map((item, index) => (
                              <tr key={index}>
                                <td>
                                  {item.serviceName.trim() ? <span className="ledger-name">{item.serviceName}</span> : <span className="paper-empty">Nama item belum diisi</span>}
                                  <span className="ledger-calc">{item.qty.toLocaleString("id-ID")} × {f(item.unitPrice)}</span>
                                </td>
                                <td className="num">{f(Number.isFinite(item.qty * item.unitPrice) ? item.qty * item.unitPrice : 0)}</td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>

                      {shown ? (
                        <div className={`recap${figuresValid ? "" : " recap-frozen"}`} style={{ width: "100%" }}>
                          {!figuresValid && <p className="recap-note">Memakai isian terakhir yang benar sampai kolom merah diperbaiki.</p>}
                          <div className="recap-line"><span>Subtotal</span><span>{f(shown.t.subtotal)}</span></div>
                          {shown.t.discount > 0 && <div className="recap-line"><span>Diskon {shown.discountType === "%" ? `(${shown.discount.toLocaleString("id-ID")}%)` : "(nominal)"}</span><span>{"\u2212"}{f(shown.t.discount)}</span></div>}
                          <div className="recap-line"><span>PPN ({shown.taxRate.toLocaleString("id-ID")}%)</span><span>{f(shown.t.tax)}</span></div>
                          <div className="recap-total"><span>Total</span><span>{f(shown.t.total)}</span></div>
                        </div>
                      ) : (
                        <div className="recap recap-frozen" style={{ width: "100%" }}>
                          <p className="recap-note">Total muncul setelah kolom yang ditandai merah diperbaiki.</p>
                        </div>
                      )}

                      {parts.length > 1 && (
                        <div className="termin">
                          <p className="label">Jadwal pembayaran</p>
                          <ol className="termin-list">
                            {parts.map((part, i) => (
                              <li key={part.name} className={i === 0 ? "termin-now" : undefined}>
                                <span className="termin-name">{part.name}<span className="termin-due">{i === 0 ? "Ditagih sekarang, " : ""}jatuh tempo {fmtDate(part.due)}</span></span>
                                <span className="termin-amt">{f(part.amount)}</span>
                              </li>
                            ))}
                          </ol>
                        </div>
                      )}

                      {shown && shown.t.total > 5_000_000 ? (
                        <div className="paper-meterai">
                          <span className="materai" aria-hidden="true">Meterai<br />10.000</span>
                          <p>Tagihan di atas Rp5 juta: tempel meterai Rp10.000 saat invoice ditandatangani.</p>
                        </div>
                      ) : null}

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
        <span className="clause-no">Pasal 3.9</span>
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
                    {invoice.terms && invoice.terms !== "full" && (
                      <p className="hint">
                        {schedule(invoiceTotal(invoice), invoice.terms, invoice.dueDate).map((part) => `${part.name} ${f(part.amount)} (${fmtDate(part.due)})`).join(" · ")}
                      </p>
                    )}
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
                          terms: invoice.terms ?? "full",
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

      <Dock
        label={parts.length > 1 ? `Total, ${parts[0].name} ${f(parts[0].amount)} ditagih sekarang` : "Total"}
        value={shown ? f(shown.t.total) : "Belum dihitung"}
        reason={canSave ? undefined : `Belum bisa disimpan atau diekspor: ${saveReason}`}
      >
        <button type="button" onClick={saveInvoice} disabled={!canSave} className="btn btn-light">
          <span className="dock-long">Simpan invoice</span>
          <span className="dock-short">Simpan</span>
        </button>
        <button type="button" onClick={exportPdf} disabled={!canSave} className="btn btn-ghost-light" aria-label="Ekspor PDF">
          <FileDown size={18} /> PDF
        </button>
      </Dock>
    </>
  );
}
