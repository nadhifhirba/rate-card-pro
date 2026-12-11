import type { ReactNode } from "react";

export function Dock({
  label,
  value,
  reason,
  children,
}: {
  label: string;
  value: string;
  reason?: string;
  children: ReactNode;
}) {
  return (
    <div className="dock" role="region" aria-label="Ringkasan dan aksi">
      <div className="dock-fig" aria-live="polite">
        {reason ? <span className="dock-why">{reason}</span> : null}
        <span className={reason ? "dock-label dock-label-quiet" : "dock-label"}>{label}</span>
        <span className="dock-value">{value}</span>
      </div>
      <div className="dock-actions">{children}</div>
      {reason && <p className="dock-reason">{reason}</p>}
    </div>
  );
}
