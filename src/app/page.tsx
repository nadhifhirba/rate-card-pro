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
    desc: "Ubah penawaran jadi invoice, ekspor PDF, lalu kirim ke klien.",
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
                <span className="excerpt-tag">Contoh</span>
                <p className="doc-ref">KTR/XII/2026/014 · 11 Desember 2026</p>
              </div>
              <span className="materai" aria-hidden="true">Meterai<br />10.000</span>
            </div>
            <p className="clause-title">Kartu Tarif: redesain aplikasi Toko&nbsp;Anyar</p>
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
            <div className="sign-grid">
              <div>
                <div className="sign-line" aria-hidden="true">
                  <svg viewBox="0 0 120 52" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path pathLength="1" d="M6 38 C12 8 22 6 24 22 C26 38 30 40 36 24 C40 14 46 14 46 26 C46 38 56 36 62 22 C66 14 72 30 80 28 C92 26 100 12 114 10" />
                  </svg>
                </div>
                <p className="sign-name">Dewi Kartika</p>
                <p className="sign-role">Penyedia jasa</p>
              </div>
              <div>
                <div className="sign-line sign-line-2" aria-hidden="true">
                  <svg viewBox="0 0 120 52" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path pathLength="1" d="M8 40 C8 12 18 8 28 14 C36 20 22 30 14 30 C30 30 40 38 52 22 C58 14 62 34 72 30 C82 26 84 12 92 14 C100 16 96 34 112 36" />
                  </svg>
                </div>
                <p className="sign-name">Raka Pratama</p>
                <p className="sign-role">Klien, PT&nbsp;Toko&nbsp;Anyar</p>
              </div>
            </div>
            <span className="stamp" aria-hidden="true">Ditandatangani</span>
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
          <h2 className="mid">Ditandatangani di peramban Anda</h2>
          <p>Tidak perlu akun. Mulai dari Kartu Tarif, selesai dengan invoice PDF.</p>
          <div>
            <Link href="/builder" className="btn btn-primary">Isi Kartu Tarif</Link>
          </div>
        </section>
      </div>
    </>
  );
}
