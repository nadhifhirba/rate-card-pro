"use client";

import { useState } from "react";
import { Plus, Eye, EyeOff, Trash2 } from "@/components/icons";
import { useStore } from "@/lib/store";
import type { Service } from "@/lib/store";

const formatIDR = (n: number) => `Rp ${n.toLocaleString("id-ID")}`;

export default function BuilderPage() {
  const { services, profile, addService, updateService, removeService, updateProfile } = useStore();
  const [showAdd, setShowAdd] = useState(false);
  const [newService, setNewService] = useState({ name: "", description: "", price: "", unit: "per proyek", category: "Umum" });
  const [editProfile, setEditProfile] = useState(false);

  const handleAdd = () => {
    if (!newService.name || !newService.price) return;
    addService({ id: "", ...newService, price: Number(newService.price), visible: true });
    setNewService({ name: "", description: "", price: "", unit: "per proyek", category: "Umum" });
    setShowAdd(false);
  };

  const grouped = services.reduce((acc, s) => {
    if (!acc[s.category]) acc[s.category] = [];
    acc[s.category].push(s);
    return acc;
  }, {} as Record<string, Service[]>);

  return (
    <>
      <section className="clause">
        <span className="clause-no">Pasal 1</span>
        <div className="clause-body">
          <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem", alignItems: "center", justifyContent: "space-between" }}>
            <h1 className="page-title">Kartu Tarif</h1>
            <button type="button" onClick={() => setShowAdd(!showAdd)} aria-expanded={showAdd} className="btn btn-seal">
              <Plus size={18} /> Tambah layanan
            </button>
          </div>
          <p className="lede">Layanan dan harga Anda. Hanya layanan yang tampil muncul di kalkulator.</p>
          {services.length === 0 && (
            <div className="note">
              Belum ada layanan. Tambahkan layanan pertama Anda untuk mengisi Pasal 1.
            </div>
          )}
        </div>
      </section>

      <section className="clause">
        <span className="clause-no">Pasal 1.1</span>
        <div className="clause-body">
          <h2 className="clause-title">Penyedia jasa</h2>
          {editProfile ? (
            <div style={{ display: "grid", gap: "1.25rem" }}>
              <div className="grid-fields">
                <div>
                  <label className="label" htmlFor="p-name">Nama</label>
                  <input id="p-name" className="field" placeholder="mis. Dewi Kartika" value={profile.name} onChange={(e) => updateProfile({ name: e.target.value })} />
                </div>
                <div>
                  <label className="label" htmlFor="p-title">Profesi, mis. UI/UX Designer</label>
                  <input id="p-title" className="field" value={profile.title} onChange={(e) => updateProfile({ title: e.target.value })} />
                </div>
              </div>
              <div>
                <label className="label" htmlFor="p-bio">Bio singkat</label>
                <textarea id="p-bio" className="field" rows={2} value={profile.bio} onChange={(e) => updateProfile({ bio: e.target.value })} />
              </div>
              <div className="grid-fields">
                <div>
                  <label className="label" htmlFor="p-email">Email</label>
                  <input id="p-email" className="field" placeholder="dewi@kartika.id" value={profile.email} onChange={(e) => updateProfile({ email: e.target.value })} />
                </div>
                <div>
                  <label className="label" htmlFor="p-phone">WhatsApp</label>
                  <input id="p-phone" className="field" placeholder="0812 5550 1423" value={profile.phone} onChange={(e) => updateProfile({ phone: e.target.value })} />
                </div>
              </div>
              <div>
                <button type="button" onClick={() => setEditProfile(false)} className="btn">Simpan profil</button>
              </div>
            </div>
          ) : (
            <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem", alignItems: "center", justifyContent: "space-between" }}>
              <div>
                <p style={{ fontWeight: 600 }}>{profile.name || "Nama Anda belum diisi"}</p>
                <p style={{ color: "var(--muted)" }}>{profile.title || "Isi profil agar tampil di dokumen"}</p>
              </div>
              <button type="button" onClick={() => setEditProfile(true)} className="btn">Ubah profil</button>
            </div>
          )}
        </div>
      </section>

      {showAdd && (
        <section className="clause">
          <span className="clause-no">Baru</span>
          <div className="clause-body">
            <h2 className="clause-title">Layanan baru</h2>
            <div className="grid-fields">
              <div>
                <label className="label" htmlFor="n-name">Nama layanan</label>
                <input id="n-name" className="field" placeholder="mis. Desain antarmuka aplikasi" value={newService.name} onChange={(e) => setNewService({ ...newService, name: e.target.value })} />
              </div>
              <div>
                <label className="label" htmlFor="n-desc">Deskripsi</label>
                <input id="n-desc" className="field" placeholder="mis. 12 layar, dua putaran revisi" value={newService.description} onChange={(e) => setNewService({ ...newService, description: e.target.value })} />
              </div>
            </div>
            <div className="grid-fields">
              <div>
                <label className="label" htmlFor="n-price">Harga (Rp)</label>
                <input id="n-price" className="field" type="number" inputMode="numeric" placeholder="mis. 2400000" value={newService.price} onChange={(e) => setNewService({ ...newService, price: e.target.value })} />
              </div>
              <div>
                <label className="label" htmlFor="n-unit">Satuan</label>
                <input id="n-unit" className="field" value={newService.unit} onChange={(e) => setNewService({ ...newService, unit: e.target.value })} />
              </div>
              <div>
                <label className="label" htmlFor="n-cat">Kategori</label>
                <input id="n-cat" className="field" value={newService.category} onChange={(e) => setNewService({ ...newService, category: e.target.value })} />
              </div>
            </div>
            <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
              <button type="button" onClick={handleAdd} disabled={!newService.name || !newService.price} className="btn btn-seal">Tambah</button>
              <button type="button" onClick={() => setShowAdd(false)} className="btn">Batal</button>
            </div>
          </div>
        </section>
      )}

      {Object.entries(grouped).map(([cat, items], gi) => (
        <section key={cat} className="clause">
          <span className="clause-no">Pasal 1.{gi + 2}</span>
          <div className="clause-body" style={{ gap: "0.75rem" }}>
            <h2 className="clause-title">{cat}</h2>
            <div>
              {items.map((s, i) => (
                <div key={s.id} className={`row ${s.visible ? "" : "row-muted"}`}>
                  <span className="row-no">{String(i + 1).padStart(2, "0")}</span>
                  <div style={{ minWidth: 0 }}>
                    <p style={{ fontWeight: 600 }}>
                      {s.name}
                      {!s.visible && <span className="mono" style={{ marginLeft: "0.6rem", fontSize: "0.875rem", fontWeight: 400 }}>Disembunyikan</span>}
                    </p>
                    {s.description && <p style={{ color: "var(--muted)" }}>{s.description}</p>}
                    <p className="price">{formatIDR(s.price)} / {s.unit}</p>
                  </div>
                  <div className="row-actions" style={{ display: "flex", gap: "0.5rem" }}>
                    <button
                      type="button"
                      onClick={() => updateService(s.id, { visible: !s.visible })}
                      aria-label={`${s.visible ? "Sembunyikan" : "Tampilkan"} ${s.name}`}
                      className="btn btn-icon"
                    >
                      {s.visible ? <Eye size={18} /> : <EyeOff size={18} />}
                    </button>
                    <button type="button" onClick={() => removeService(s.id)} aria-label={`Hapus ${s.name}`} className="btn btn-icon btn-danger">
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      ))}

    </>
  );
}
