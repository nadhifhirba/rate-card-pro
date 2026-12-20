"use client";

import { useState } from "react";
import { rp } from "@/lib/format";

type Props = {
  number: string;
  date: string;
  title: string;
  items: { name: string; amount: number }[];
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
};

const plain = (n: number) => rp(n).replace(/\u00a0/g, " ");

export function SampleStamp({ number, date, title, items, subtotal, discount, tax, total }: Props) {
  const [busy, setBusy] = useState(false);

  const open = async () => {
    if (busy) return;
    setBusy(true);
    const tab = window.open("", "_blank");
    try {
      const { jsPDF } = await import("jspdf");
      const doc = new jsPDF({ unit: "mm", format: "a4" });
      const pageW = doc.internal.pageSize.getWidth();
      const left = 14;
      const right = pageW - 14;
      const accent: [number, number, number] = [123, 30, 43];
      const muted: [number, number, number] = [120, 120, 130];

      doc.setFillColor(...accent);
      doc.rect(left, 12, 18, 4, "F");
      doc.setTextColor(20, 20, 24);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(18);
      doc.text("PENAWARAN", left, 24);
      doc.setFontSize(10);
      doc.text(number, right, 24, { align: "right" });
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(...muted);
      doc.text("Dewi Kartika · Desainer antarmuka", left, 30);
      doc.text(date, right, 30, { align: "right" });
      doc.setTextColor(...accent);
      doc.setFont("helvetica", "bold");
      doc.text("CONTOH, BUKAN DATA ANDA", left, 36);
      doc.setDrawColor(220, 220, 224);
      doc.line(left, 40, right, 40);

      doc.setTextColor(20, 20, 24);
      doc.setFontSize(12);
      doc.text(title, left, 50);

      let y = 58;
      doc.setFillColor(24, 24, 27);
      doc.rect(left, y, right - left, 8, "F");
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(8.5);
      doc.text("RINCIAN", left + 2, y + 5.5);
      doc.text("JUMLAH HARGA", right - 2, y + 5.5, { align: "right" });
      y += 15;

      doc.setTextColor(20, 20, 24);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      for (const item of items) {
        doc.text(item.name, left + 2, y);
        doc.text(plain(item.amount), right - 2, y, { align: "right" });
        doc.line(left, y + 3.5, right, y + 3.5);
        y += 10;
      }

      const line = (label: string, value: string, bold = false) => {
        doc.setFont("helvetica", bold ? "bold" : "normal");
        doc.setFontSize(bold ? 12 : 10);
        doc.text(label, right - 70, y);
        doc.text(value, right - 2, y, { align: "right" });
        y += bold ? 9 : 6.5;
      };
      y += 2;
      line("Subtotal", plain(subtotal));
      line("Diskon (5%)", `-${plain(discount)}`);
      line("PPN (11%)", plain(tax));
      doc.line(right - 70, y - 3, right, y - 3);
      y += 2;
      line("Total", plain(total), true);

      y += 6;
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.5);
      doc.setTextColor(...muted);
      doc.text("PEMBAYARAN", left, y);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.setTextColor(20, 20, 24);
      doc.text("Rekening Anda muncul di sini. Jatuh tempo 14 hari.", left, y + 5.5);

      const url = doc.output("bloburl").toString();
      if (tab) tab.location.href = url;
      else doc.save("Contoh_penawaran_Kontrak.pdf");
    } catch {
      tab?.close();
    } finally {
      setBusy(false);
    }
  };

  return (
    <button type="button" className="stamp stamp-btn" onClick={open} aria-busy={busy}>
      Siap PDF
      <span className="sr-only">, buka contoh penawaran sebagai PDF di tab baru</span>
    </button>
  );
}
