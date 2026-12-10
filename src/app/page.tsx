import Link from "next/link";
import { ArrowRight } from "@/components/icons";
import { rp } from "@/lib/format";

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
        <div className="band-inner">
          <h1 className="display">
            <span className="line-mask">
              <span className="line-rise">Buat kartu tarif,</span>
            </span>
            <span className="line-mask">
              <span className="line-rise d2">penawaran, dan&nbsp;invoice.</span>
            </span>
          </h1>
          <p className="band-lede fade-in">Tulis harga sebelum kerja dimulai, hitung proyek, lalu terbitkan&nbsp;invoice.</p>
          <div className="fade-in">
            <Link href="/builder" className="btn btn-light">
              Mulai buat kartu tarif <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </header>

      <div className="page home-grid">
        <figure className="excerpt" aria-label="Contoh perjanjian tarif">
          <div>
            <p className="doc-ref">KTR/12/2026-014 · 10 Desember 2026</p>
            <p className="clause-title">Perjanjian tarif: redesain aplikasi Toko&nbsp;Anyar</p>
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
                  <td className="num">{rp(i.qty * i.price)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="recap">
            <div className="recap-line"><span>Subtotal</span><span>{rp(subtotal)}</span></div>
            <div className="recap-line"><span>Diskon (5%)</span><span>-{rp(discount)}</span></div>
            <div className="recap-line"><span>PPN (11%)</span><span>{rp(tax)}</span></div>
            <div className="recap-total"><span>Total</span><span>{rp(total)}</span></div>
          </div>
          <div className="sign-grid">
            <div>
              <div className="sign-line" aria-hidden="true"><span>Dewi K.</span></div>
              <p className="sign-name">Dewi Kartika</p>
              <p className="sign-role">Penyedia jasa</p>
            </div>
            <div>
              <div className="sign-line sign-line-2" aria-hidden="true"><span>Raka P.</span></div>
              <p className="sign-name">Raka Pratama</p>
              <p className="sign-role">Klien, PT&nbsp;Toko&nbsp;Anyar</p>
            </div>
          </div>
        </figure>

        <nav aria-label="Daftar pasal" className="index">
          <h2 className="mid">Tiga pasal, satu dokumen</h2>
          {clauses.map((c) => (
            <Link key={c.href} href={c.href} className="index-row">
              <span className="index-no">{c.no}</span>
              <span className="index-body">
                <span className="clause-title">{c.title}</span>
                <span className="index-desc">{c.desc}</span>
              </span>
              <span className="index-go" aria-hidden="true"><ArrowRight size={18} /></span>
            </Link>
          ))}
        </nav>
      </div>
    </>
  );
}
