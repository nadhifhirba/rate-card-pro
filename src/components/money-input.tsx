"use client";

import type { InputHTMLAttributes } from "react";
import { digitsOnly, groupDigits } from "@/lib/format";

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "type"> & {
  digits: string;
  onDigits: (digits: string) => void;
};

export function MoneyInput({ digits, onDigits, className = "field", ...rest }: Props) {
  return (
    <div className="field-unit field-unit-left" data-unit="Rp">
      <input
        {...rest}
        className={className}
        inputMode="numeric"
        autoComplete="off"
        value={groupDigits(digits)}
        onFocus={(e) => e.currentTarget.select()}
        onChange={(e) => onDigits(digitsOnly(e.target.value).slice(0, 13))}
      />
    </div>
  );
}
