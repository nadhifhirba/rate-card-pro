"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Plus, Eye, EyeOff, FileDown, Edit3 } from "@/components/icons";
import { ConfirmDelete } from "@/components/confirm-delete";
import { SAMPLE_SERVICE, useStore } from "@/lib/store";
import type { Service } from "@/lib/store";
import { MAX_PRICE, rp } from "@/lib/format";
import { MoneyInput } from "@/components/money-input";

const blank = { name: "", description: "", price: "", unit: "per proyek", category: "Umum" };

const priceError = (raw: string): string => {
  if (raw.trim() === "") return "Isi harga layanan.";
  const n = Number(raw);
  if (n === 0) return "Harga harus lebih dari Rp 0.";
  if (n > MAX_PRICE) return "Harga maksimal Rp 1.000.000.000.";
  return "";
};

export default function BuilderPage() {
  const { services, profile, addService, updateService, removeService, updateProfile } = useStore();
  const [showAdd, setShowAdd] = useState(false);
  const [newService, setNewService] = useState(blank);
  const [touched, setTouched] = useState({ name: false, price: false });
  const importRef = useRef<HTMLInputElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLDivElement>(null);
  const [backupMsg, setBackupMsg] = useState("");
  const [editId, setEditId] = useState<string | null>(null);
  const [draft, setDraft] = useState(blank);
  const editErr = draft.name.trim() === "" ? "Isi nama layanan." : priceError(draft.price);

  const startEdit = (s: Service) => {
    setEditId(s.id);
    setDraft({ name: s.name, description: s.description, price: String(s.price), unit: s.unit, category: s.category });
  };
  const saveEdit = () => {
    if (!editId || editErr) return;
    updateService(editId, { ...draft, name: draft.name.trim(), price: Number(draft.price) });
    setEditId(null);
  };

  const exportBackup = () => {
    const blob = new Blob([JSON.stringify({ services, profile }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "kartu-tarif.json";
    a.click();
    URL.revokeObjectURL(url);
    setBackupMsg("Cadangan kartu-tarif.json diunduh.");
  };

  const importBackup = async (file: File | undefined) => {
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      if (!Array.isArray(data.services)) throw new Error("format");
      data.services.forEach((sv: Service) => {
        if (typeof sv.name === "string" && typeof sv.price === "number") {
          addService({ id: "", name: sv.name, description: sv.description ?? "", price: sv.price, unit: sv.unit || "per proyek", category: sv.category || "Umum", visible: sv.visible !== false });
        }
      });
      if (data.profile && typeof data.profile === "object") updateProfile(data.profile);
      setBackupMsg("Cadangan dipulihkan.");
    } catch {
      setBackupMsg("Berkas tidak dapat dibaca. Pilih berkas kartu-tarif.json.");
    }
  };

  const nameErr = newService.name.trim() === "" ? "Isi nama layanan." : "";
  const priceErr = priceError(newService.price);
  const emailErr =
    profile.email.trim() !== "" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email.trim())
      ? "Format email belum benar, contoh dewi@kartika.id."
      : "";
  const valid = !nameErr && !priceErr;
  const showPriceErr = !!priceErr && (touched.price || newService.price.trim() !== "");
  const reason = [touched.name ? "" : nameErr, showPriceErr ? "" : priceErr].filter(Boolean)[0] ?? "";

  useEffect(() => {
    if (!showAdd) return;
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    nameRef.current?.focus({ preventScroll: true });
  }, [showAdd]);

  const handleAdd = () => {
    setTouched({ name: true, price: true });
    if (!valid) return;
    addService({ id: "", ...newService, name: newService.name.trim(), price: Number(newService.price), visible: true });
    setNewService(blank);
    setTouched({ name: false, price: false });
    setShowAdd(false);
  };

  const grouped = services.reduce(
    (acc, s) => {
      if (!acc[s.category]) acc[s.category] = [];
      acc[s.category].push(s);
      return acc;
    },
    {} as Record<string, Service[]>,
  );

  return (
    <>
      <header className="band band-page">
        <div className="band-inner">
          <h1 className="display">
            <span className="line-mask"><span className="line-rise">Kartu Tarif</span></span>
          </h1>
          <p className="band-lede fade-in">Layanan dan harga Anda. Layanan yang disembunyikan tidak muncul di&nbsp;Penawaran.</p>
          <div className="band-actions fade-in">
            <span className="band-figure-label">{services.length} layanan, {services.filter((s) => s.visible).length}&nbsp;ditampilkan</span>
          </div>
        </div>
      </header>

      <div className="page">
        <section className="clause">
          <span className="clause-no">Pasal 1.1</span>
          <div className="clause-body">
            <h2 className="mid">Penyedia jasa</h2>
            <div style={{ display: "grid", gap: "1.25rem" }}>
              <div className="grid-fields">
                <div>
                  <label className="label" htmlFor="p-name">Nama</label>
                  <input id="p-name" className="field" placeholder="mis. Dewi Kartika" value={profile.name} onChange={(e) => updateProfile({ name: e.target.value })} />
                </div>
                <div>
                  <label className="label" htmlFor="p-title">Profesi</label>
                  <input id="p-title" className="field" placeholder="mis. UI/UX Designer" value={profile.title} onChange={(e) => updateProfile({ title: e.target.value })} />
                </div>
              </div>
              <div className="grid-fields">
                <div>
                  <label className="label" htmlFor="p-email">Email</label>
                  <input id="p-email" className="field" inputMode="email" placeholder="dewi@kartika.id" value={profile.email} aria-invalid={!!emailErr} aria-describedby="p-email-err" onChange={(e) => updateProfile({ email: e.target.value })} />
                  {emailErr && <p id="p-email-err" className="field-error">{emailErr}</p>}
                </div>
                <div>
                  <label className="label" htmlFor="p-phone">WhatsApp</label>
                  <input id="p-phone" className="field" inputMode="tel" placeholder="0812 5550 1423" value={profile.phone} onChange={(e) => updateProfile({ phone: e.target.value })} />
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="clause" id="daftar">
          <span className="clause-no">Pasal 1.2</span>
          <div className="clause-body" style={{ gap: "1rem" }}>
            <div className="head-row">
              <h2 className="mid">Daftar layanan</h2>
              {!showAdd && (
                <button type="button" className="btn btn-primary" onClick={() => setShowAdd(true)}>
                  <Plus size={18} /> Tambah layanan
                </button>
              )}
            </div>
              {showAdd && (
                <div className="new-service" ref={formRef}>
                  <h3 className="clause-title">Layanan baru</h3>
              <div className="grid-fields">
                <div>
                  <label className="label" htmlFor="n-name">Nama layanan<span className="req">wajib</span></label>
                  <input
                    ref={nameRef}
                    id="n-name"
                    className="field"
                    placeholder="mis. Desain antarmuka aplikasi"
                    value={newService.name}
                    aria-invalid={touched.name && !!nameErr}
                    aria-describedby="n-name-err"
                    onBlur={() => setTouched((t) => ({ ...t, name: true }))}
                    onChange={(e) => setNewService({ ...newService, name: e.target.value })}
                  />
                  {touched.name && nameErr && <p id="n-name-err" className="field-error">{nameErr}</p>}
                </div>
                <div>
                  <label className="label" htmlFor="n-desc">Deskripsi</label>
                  <input id="n-desc" className="field" placeholder="mis. 12 layar, dua putaran revisi" value={newService.description} onChange={(e) => setNewService({ ...newService, description: e.target.value })} />
                </div>
              </div>
              <div className="grid-fields">
                <div>
                  <label className="label" htmlFor="n-price">Harga<span className="req">wajib</span></label>
                  <MoneyInput
                    id="n-price"
                    placeholder="mis. 2.400.000"
                    digits={newService.price}
                    aria-invalid={showPriceErr}
                    aria-describedby="n-price-err"
                    onBlur={() => setTouched((t) => ({ ...t, price: true }))}
                    onDigits={(d) => setNewService({ ...newService, price: d })}
                  />
                  {showPriceErr && <p id="n-price-err" className="field-error">{priceErr}</p>}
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
              <div className="head-row" style={{ justifyContent: "flex-start" }}>
                <button type="button" onClick={handleAdd} aria-disabled={!valid} className="btn btn-primary">Tambah ke kartu tarif</button>
                <button type="button" onClick={() => setShowAdd(false)} className="btn">Batal</button>
                {reason && <span className="hint">Belum bisa ditambah: {reason.charAt(0).toLowerCase() + reason.slice(1)}</span>}
              </div>
                </div>
              )}

              {services.length === 0 && !showAdd && (
                <div className="sample">
                  <p className="hint">Belum ada layanan. Contoh baris di bawah bisa langsung dipakai lalu diubah harganya, atau tambah layanan Anda sendiri.</p>
                  <div className="row row-sample">
                    <span className="row-no">Contoh</span>
                    <div className="row-main" style={{ minWidth: 0 }}>
                      <p className="row-title">{SAMPLE_SERVICE.name}</p>
                      <p style={{ color: "var(--muted)" }}>{SAMPLE_SERVICE.description}</p>
                      <p style={{ whiteSpace: "nowrap" }}>{rp(SAMPLE_SERVICE.price)} / {SAMPLE_SERVICE.unit}</p>
                    </div>
                    <div className="row-actions">
                      <button type="button" className="btn" onClick={() => addService({ id: "", ...SAMPLE_SERVICE })}>
                        <Plus size={18} /> Pakai contoh ini
                      </button>
                    </div>
                  </div>
                </div>
              )}
              {Object.entries(grouped).map(([cat, items]) => (
                <div key={cat} className="service-group">
                  {Object.keys(grouped).length > 1 && <h3 className="group-title">{cat}</h3>}
                  <div>
                    {items.map((s, i) => (
                      editId === s.id ? (
                      <div key={s.id} className="row row-edit">
                        <span className="row-no">{String(i + 1).padStart(2, "0")}</span>
                        <div className="row-main edit-fields" style={{ minWidth: 0 }}>
                          <div className="grid-fields">
                            <div>
                              <label className="label" htmlFor={`e-name-${s.id}`}>Nama layanan</label>
                              <input id={`e-name-${s.id}`} className="field" autoFocus value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
                            </div>
                            <div>
                              <label className="label" htmlFor={`e-desc-${s.id}`}>Deskripsi</label>
                              <input id={`e-desc-${s.id}`} className="field" value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} />
                            </div>
                          </div>
                          <div className="grid-fields">
                            <div>
                              <label className="label" htmlFor={`e-price-${s.id}`}>Harga</label>
                              <MoneyInput id={`e-price-${s.id}`} digits={draft.price} aria-invalid={!!priceError(draft.price)} onDigits={(d) => setDraft({ ...draft, price: d })} />
                            </div>
                            <div>
                              <label className="label" htmlFor={`e-unit-${s.id}`}>Satuan</label>
                              <input id={`e-unit-${s.id}`} className="field" value={draft.unit} onChange={(e) => setDraft({ ...draft, unit: e.target.value })} />
                            </div>
                          </div>
                          {editErr && <p className="field-error" role="status">{editErr}</p>}
                        </div>
                        <div className="row-actions">
                          <button type="button" className="btn btn-primary" aria-disabled={!!editErr} onClick={saveEdit}>Simpan</button>
                          <button type="button" className="btn" onClick={() => setEditId(null)}>Batal</button>
                        </div>
                      </div>
                      ) : (
                      <div key={s.id} className={`row ${s.visible ? "" : "row-muted"}`}>
                        <span className="row-no">{String(i + 1).padStart(2, "0")}</span>
                        <div className="row-main" style={{ minWidth: 0 }}>
                          <p className="row-title">
                            {s.name}
                            {!s.visible && <span style={{ marginLeft: "0.6rem", fontWeight: 400 }}>(disembunyikan)</span>}
                          </p>
                          {s.description && <p style={{ color: "var(--muted)" }}>{s.description}</p>}
                          <p style={{ whiteSpace: "nowrap" }}>{rp(s.price)} / {s.unit}</p>
                        </div>
                        <div className="row-actions">
                          <button
                            type="button"
                            onClick={() => updateService(s.id, { visible: !s.visible })}
                            className="btn"
                            aria-label={`${s.visible ? "Sembunyikan" : "Tampilkan"} ${s.name}`}
                          >
                            {s.visible ? <Eye size={18} /> : <EyeOff size={18} />} {s.visible ? "Sembunyikan" : "Tampilkan"}
                          </button>
                          <button type="button" className="btn" onClick={() => startEdit(s)} aria-label={`Ubah ${s.name}`}>
                            <Edit3 size={18} /> Ubah
                          </button>
                          <ConfirmDelete name={s.name} onConfirm={() => removeService(s.id)} />
                        </div>
                      </div>
                      )
                    ))}
                  </div>
                </div>
              ))}
          </div>
        </section>

        <section className="clause">
          <span className="clause-no">Pasal 1.3</span>
          <div className="clause-body">
            <h2 className="mid">Cadangan data</h2>
            <p className="lede">Data hanya tersimpan di peramban ini. Unduh cadangan agar tidak hilang saat data peramban dibersihkan.</p>
            <div className="facts">
              <button type="button" className="btn" onClick={exportBackup}><FileDown size={18} /> Unduh cadangan</button>
              <button type="button" className="btn" onClick={() => importRef.current?.click()}>Pulihkan dari berkas</button>
              <input ref={importRef} type="file" accept="application/json,.json" className="sr-only" tabIndex={-1} aria-label="Berkas cadangan" onChange={(e) => { importBackup(e.target.files?.[0]); e.target.value = ""; }} />
            </div>
            {backupMsg && <p className="hint" role="status">{backupMsg}</p>}
          </div>
        </section>

        {services.length > 0 && (
          <section className="clause">
            <span className="clause-no">Lanjut</span>
            <div className="clause-body">
              <Link href="/calculator" className="next-link">Hitung Penawaran, Pasal&nbsp;2</Link>
            </div>
          </section>
        )}
      </div>
    </>
  );
}
