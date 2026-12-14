import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "@/components/icons";
import { rp } from "@/lib/format";

const clauses = [
  {
    href: "/builder",
    no: "Pasal 1",
    title: "Kartu Tarif",
    desc: "Daftar layanan dan harga Anda. Layanan yang disembunyikan tidak muncul di Penawaran.",
  },
  {
    href: "/calculator",
    no: "Pasal 2",
    title: "Penawaran",
    desc: "Pilih layanan, atur kuantitas, tambah diskon dan PPN. Total langsung terhitung.",
  },
  {
    href: "/invoice",
    no: "Pasal 3",
    title: "Invoice",
    desc: "Ubah penawaran jadi invoice, lalu ekspor sebagai PDF.",
  },
];

const sample = [
  { name: "Desain antarmuka aplikasi, 12 layar", qty: 1, price: 7_200_000 },
  { name: "Sistem komponen dan panduan gaya", qty: 1, price: 2_400_000 },
];

const subtotal = sample.reduce((s, i) => s + i.qty * i.price, 0);
const discount = Math.round(subtotal * 0.05);
const tax = Math.round((subtotal - discount) * 0.11);
const total = subtotal - discount + tax;

export const metadata: Metadata = { title: { absolute: "Beranda · Kontrak" } };

export default function Home() {
  return (
    <>
      <header className="band band-home">
        <div className="band-inner home-hero">
          <div className="hero-copy">
            <h1 className="display">
              <span className="line-mask">
                <span className="line-rise">Buat kartu tarif,</span>
              </span>
              <span className="line-mask">
                <span className="line-rise d2">penawaran, dan&nbsp;invoice</span>
              </span>
            </h1>
            <p className="band-lede fade-in">Tulis harga sebelum kerja dimulai, hitung proyek, lalu terbitkan&nbsp;invoice.</p>
            <div className="fade-in">
              <Link href="/builder" className="btn btn-light hero-cta">
                Mulai isi Kartu&nbsp;Tarif <ArrowRight size={20} />
              </Link>
            </div>
          </div>

          <figure className="excerpt fade-in" aria-label="Contoh perjanjian tarif">
            <div className="excerpt-head">
              <div>
                <span className="excerpt-tag">Contoh, bukan data Anda</span>
                <p className="doc-ref">PNW/XII/2026/014 · 11 Desember 2026</p>
              </div>
            </div>
            <p className="clause-title">Penawaran: redesain aplikasi Toko&nbsp;Anyar</p>
            <table className="ledger">
              <thead>
                <tr>
                  <th scope="col">Rincian</th>
                  <th scope="col" className="num">Jumlah harga</th>
                </tr>
              </thead>
              <tbody>
                {sample.map((i, n) => (
                  <tr key={i.name} className="ledger-in" style={{ animationDelay: `${0.55 + n * 0.12}s` }}>
                    <td>{i.name}</td>
                    <td className="num">{rp(i.qty * i.price)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="recap">
              <div className="recap-line"><span>Subtotal</span><span>{rp(subtotal)}</span></div>
              <div className="recap-line"><span>Diskon (5%)</span><span>{"\u2212"}{rp(discount)}</span></div>
              <div className="recap-line"><span>PPN (11%)</span><span>{rp(tax)}</span></div>
              <div className="recap-total"><span>Total</span><span>{rp(total)}</span></div>
            </div>
            <div className="excerpt-pay">
              <p className="label">Pembayaran</p>
              <p>BCA 123 456 7890 a.n. Dewi Kartika, jatuh tempo 14 hari.</p>
            </div>
            <span className="stamp" aria-hidden="true">Siap PDF</span>
          </figure>
        </div>
      </header>

      <div className="page home-grid">
        <nav aria-label="Daftar pasal" className="index home-left">
          <h2 className="mid">Mulai dari Pasal&nbsp;1</h2>
          {clauses.map((c) => (
            <Link key={c.href} href={c.href} className="index-row">
              <span className="index-no">{c.no}</span>
              <span className="index-body">
                <span className="clause-title">{c.title}</span>
                <span className="index-desc">{c.desc}</span>
              </span>
              <span className="index-go" aria-hidden="true"><ArrowRight size={22} /></span>
            </Link>
          ))}
        </nav>
        <section className="closing" aria-label="Penutup">
          <h2 className="mid">Disusun di peramban Anda</h2>
          <p>Tidak perlu akun. Mulai dari Kartu Tarif, selesai dengan invoice PDF.</p>
          <div>
            <Link href="/builder" className="btn btn-primary">Isi Kartu Tarif</Link>
          </div>
        </section>
      </div>
    </>
  );
}
