"use client";

import { useState } from "react";
import type { InputHTMLAttributes } from "react";
import { digitsOnly, groupDigits } from "@/lib/format";

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "type"> & {
  digits: string;
  onDigits: (digits: string) => void;
};

export function MoneyInput({ digits, onDigits, className = "field", id, onFocus, "aria-describedby": describedBy, ...rest }: Props) {
  const [dropped, setDropped] = useState({ minus: false, letters: false });
  const noteId = id ? `${id}-note` : undefined;
  const what =
    dropped.minus && dropped.letters ? "Tanda minus dan huruf" : dropped.minus ? "Tanda minus" : dropped.letters ? "Huruf" : "";
  const kept = groupDigits(digits);

  return (
    <>
      <div className="field-unit field-unit-left" data-unit="Rp">
        <input
          {...rest}
          id={id}
          className={className}
          inputMode="numeric"
          autoComplete="off"
          value={kept}
          aria-describedby={[describedBy, what ? noteId : ""].filter(Boolean).join(" ") || undefined}
          onFocus={(e) => {
            setDropped({ minus: false, letters: false });
            e.currentTarget.select();
            onFocus?.(e);
          }}
          onChange={(e) => {
            const raw = e.target.value;
            const minus = raw.includes("-");
            const letters = /[^\d.,\s-]/.test(raw);
            if (minus || letters) setDropped((d) => ({ minus: d.minus || minus, letters: d.letters || letters }));
            onDigits(digitsOnly(raw).slice(0, 13));
          }}
        />
      </div>
      {what && (
        <p id={noteId} className="field-error" role="status">
          {what} tidak dipakai, harga hanya berisi angka. {kept ? `Tercatat Rp ${kept}.` : "Harga belum terisi."}
        </p>
      )}
    </>
  );
}
