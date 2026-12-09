import Link from "next/link";
import { ArrowRight } from "@/components/icons";

const clauses = [
  {
    href: "/builder",
    no: "Pasal 1",
    title: "Kartu Tarif",
    desc: "Daftar layanan dan harga Anda. Sembunyikan harga yang dibahas per klien.",
  },
  {
    href: "/calculator",
    no: "Pasal 2",
    title: "Kalkulator Penawaran",
    desc: "Pilih layanan, atur jumlah, tambah diskon dan PPN. Total langsung terhitung.",
  },
  {
    href: "/invoice",
    no: "Pasal 3",
    title: "Invoice",
    desc: "Ubah penawaran jadi invoice, ekspor PDF, lalu kirim ke klien.",
  },
];

const sample = [
  { name: "Desain antarmuka aplikasi, 12 layar", qty: 1, price: 7_200_000 },
  { name: "Sistem komponen dan panduan gaya", qty: 1, price: 2_400_000 },
];

const rp = (n: number) => `Rp ${n.toLocaleString("id-ID")}`;
const subtotal = sample.reduce((s, i) => s + i.qty * i.price, 0);
const discount = Math.round(subtotal * 0.05);
const tax = Math.round((subtotal - discount) * 0.11);
const total = subtotal - discount + tax;

export default function Home() {
  return (
    <>
      <section className="hero">
        <div style={{ display: "grid", gap: "1.75rem" }}>
          <h1 className="title">
            <span className="line-mask">
              <span className="line-rise">Buat kartu tarif,</span>
            </span>
            <span className="line-mask">
              <span className="line-rise d2">penawaran, dan invoice.</span>
            </span>
          </h1>
          <p className="lede fade-in">
            Tulis harga sebelum kerja dimulai, hitung proyek, lalu terbitkan invoice.
          </p>
          <div className="fade-in">
            <Link href="/builder" className="btn btn-seal">
              Mulai buat kartu tarif <ArrowRight size={18} />
            </Link>
          </div>
        </div>

        <figure className="excerpt fade-in" style={{ margin: 0 }} aria-label="Contoh perjanjian tarif">
          <div>
            <span className="clause-no">KTR/12/2026-014 · 9 Desember 2026</span>
            <p className="clause-title" style={{ marginTop: "0.35rem" }}>Perjanjian tarif: redesain aplikasi Toko Anyar</p>
          </div>
          <table className="ledger">
            <thead>
              <tr>
                <th scope="col">Rincian</th>
                <th scope="col" className="num">Jumlah harga</th>
              </tr>
            </thead>
            <tbody>
              {sample.map((i) => (
                <tr key={i.name}>
                  <td>{i.name}</td>
                  <td className="num price">{rp(i.qty * i.price)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="recap" style={{ width: "100%" }}>
            <div className="recap-line"><span>Subtotal</span><span className="price">{rp(subtotal)}</span></div>
            <div className="recap-line"><span>Diskon (5%)</span><span className="price">-{rp(discount)}</span></div>
            <div className="recap-line"><span>PPN (11%)</span><span className="price">{rp(tax)}</span></div>
            <div className="recap-total"><span>Total nilai</span><span className="price">{rp(total)}</span></div>
          </div>
          <div className="sign-grid">
            <div>
              <div className="sign-line" aria-hidden="true">Dewi K.</div>
              <p className="sign-name">Dewi Kartika</p>
              <p className="sign-role">Penyedia jasa</p>
            </div>
            <div>
              <div className="sign-line" aria-hidden="true">Raka P.</div>
              <p className="sign-name">Raka Pratama</p>
              <p className="sign-role">Klien, PT Toko Anyar</p>
            </div>
          </div>
        </figure>
      </section>

      <nav aria-label="Daftar pasal">
        {clauses.map((c) => (
          <Link key={c.href} href={c.href} className="clause-link">
            <span className="clause-no" style={{ paddingTop: 0 }}>{c.no}</span>
            <span>
              <span className="clause-title" style={{ display: "block" }}>{c.title}</span>
              <span style={{ display: "block", color: "var(--muted)", maxWidth: "40rem" }}>{c.desc}</span>
            </span>
            <span className="go" aria-hidden="true"><ArrowRight size={18} /></span>
          </Link>
        ))}
      </nav>
    </>
  );
}
