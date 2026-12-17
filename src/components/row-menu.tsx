"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Eye, EyeOff, MoreHorizontal, Trash2 } from "@/components/icons";

export function RowMenu({
  name,
  visible,
  onToggle,
  onDelete,
}: {
  name: string;
  visible: boolean;
  onToggle: () => void;
  onDelete: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [asking, setAsking] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        trigger.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    wrap.current?.querySelector<HTMLButtonElement>(".row-menu-item")?.focus();
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (asking) {
    return (
      <span className="confirm" role="group" aria-label={`Konfirmasi hapus ${name}`}>
        <span className="confirm-text">Hapus {name}?</span>
        <button type="button" className="btn btn-danger-fill" onClick={() => { setAsking(false); onDelete(); }}>
          Ya,&nbsp;hapus
        </button>
        <button type="button" className="btn" onClick={() => { setAsking(false); trigger.current?.focus(); }}>
          Batal
        </button>
      </span>
    );
  }

  return (
    <div className="row-more" ref={wrap}>
      <button
        ref={trigger}
        type="button"
        className="btn btn-icon"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        aria-label={`Aksi lain untuk ${name}`}
        onClick={() => setOpen((o) => !o)}
      >
        <MoreHorizontal size={20} />
      </button>
      {open && (
        <div className="row-menu" role="menu" id={menuId} aria-label={`Aksi lain untuk ${name}`}>
          <button type="button" role="menuitem" className="row-menu-item" onClick={() => { setOpen(false); onToggle(); trigger.current?.focus(); }}>
            {visible ? <EyeOff size={18} /> : <Eye size={18} />} {visible ? "Sembunyikan dari Penawaran" : "Tampilkan di Penawaran"}
          </button>
          <button type="button" role="menuitem" className="row-menu-item row-menu-danger" onClick={() => { setOpen(false); setAsking(true); }}>
            <Trash2 size={18} /> Hapus layanan
          </button>
        </div>
      )}
    </div>
  );
}
