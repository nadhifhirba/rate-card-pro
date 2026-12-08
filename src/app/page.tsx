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
    title: "Kalkulator Proyek",
    desc: "Pilih layanan, atur jumlah, tambah diskon dan PPN. Total langsung terhitung.",
  },
  {
    href: "/invoice",
    no: "Pasal 3",
    title: "Invoice",
    desc: "Ubah quote jadi invoice, ekspor PDF, lalu kirim ke klien.",
  },
];

export default function Home() {
  return (
    <>
      <section className="hero">
        <div style={{ display: "grid", gap: "1.75rem" }}>
          <h1 className="title">
            <span className="line-mask">
              <span className="line-rise">Perjanjian</span>
            </span>
            <span className="line-mask">
              <span className="line-rise d2" style={{ color: "var(--seal)" }}>
                Tarif
              </span>
            </span>
          </h1>
          <p className="lede fade-in">
            Harga ditulis jelas sebelum kerja dimulai, dalam satu dokumen bernomor pasal.
          </p>
          <div className="fade-in">
            <Link href="/builder" className="btn btn-seal">
              Setuju, mulai dari Pasal 1 <ArrowRight size={18} />
            </Link>
          </div>
        </div>

        <figure className="excerpt fade-in" style={{ margin: 0 }} aria-label="Contoh pasal">
          <div className="clause" style={{ gridTemplateColumns: "1fr", padding: 0, border: 0, rowGap: "0.75rem" }}>
            <span className="clause-no">Pasal 3.3</span>
            <p className="clause-title">Rincian item</p>
            <p>
              Prototipe interaktif dan dokumentasi, <span className="price" style={{ fontWeight: 600 }}>Rp 4.500.000</span>,
              dibayar separuh di muka dan sisanya setelah berkas akhir diserahkan.
            </p>
            <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: "1rem" }}>
              <div style={{ display: "flex", gap: "0.75rem" }}>
                <div className="paraf paraf-signed" aria-hidden="true">RP</div>
                <div className="paraf">Paraf</div>
              </div>
              <span className="stamp" aria-hidden="true">Setuju</span>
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
            <span className="paraf" aria-hidden="true">Paraf</span>
          </Link>
        ))}
      </nav>
    </>
  );
}
