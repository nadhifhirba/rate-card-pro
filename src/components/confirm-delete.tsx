"use client";

import { useState } from "react";
import { Trash2 } from "@/components/icons";

export function ConfirmDelete({
  name,
  onConfirm,
  label = "Hapus",
  question,
  disabled = false,
}: {
  name: string;
  onConfirm: () => void;
  label?: string;
  question?: string;
  disabled?: boolean;
}) {
  const [asking, setAsking] = useState(false);

  if (!asking) {
    return (
      <button type="button" className="btn btn-danger" disabled={disabled} onClick={() => setAsking(true)} aria-label={`${label} ${name}`}>
        <Trash2 size={18} /> {label}
      </button>
    );
  }

  return (
    <span className="confirm" role="group" aria-label={`Konfirmasi ${label.toLowerCase()} ${name}`}>
      <span className="confirm-text">{question ?? `Hapus ${name}?`}</span>
      <button
        type="button"
        className="btn btn-danger-fill"
        onClick={() => {
          setAsking(false);
          onConfirm();
        }}
      >
        Ya,&nbsp;{label.toLowerCase()}
      </button>
      <button type="button" className="btn" onClick={() => setAsking(false)}>
        Batal
      </button>
    </span>
  );
}
