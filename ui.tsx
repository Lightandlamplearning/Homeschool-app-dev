import { X } from "lucide-react";
import type { ReactNode } from "react";

export function Card({
  children,
  className = "",
  highlight = false,
}: {
  children: ReactNode;
  className?: string;
  highlight?: boolean;
}) {
  return (
    <section
      className={`rounded-card shadow-soft p-5 ${
        highlight ? "bg-gold-soft" : "bg-card"
      } ${className}`}
    >
      {children}
    </section>
  );
}

export function CardTitle({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-3 mb-3">
      <div>
        <h2 className="text-lg font-semibold text-pine leading-tight">{title}</h2>
        {subtitle && <p className="text-sm text-ink-soft mt-0.5">{subtitle}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function Chip({
  children,
  tone = "moss",
  className = "",
}: {
  children: ReactNode;
  tone?: "moss" | "gold" | "plain" | "blue";
  className?: string;
}) {
  const tones = {
    moss: "bg-moss-soft text-pine",
    gold: "bg-gold-soft text-pine",
    blue: "bg-bluey/15 text-bluey",
    plain: "bg-paper text-ink-soft",
  } as const;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-pill px-3 py-1 text-xs font-bold ${tones[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

export function PillButton({
  children,
  onClick,
  tone = "pine",
  className = "",
  type = "button",
  disabled = false,
}: {
  children: ReactNode;
  onClick?: () => void;
  tone?: "pine" | "moss" | "gold" | "ghost" | "danger";
  className?: string;
  type?: "button" | "submit";
  disabled?: boolean;
}) {
  const tones = {
    pine: "bg-pine text-card hover:opacity-90",
    moss: "bg-moss-soft text-pine hover:bg-moss/40",
    gold: "bg-gold text-card hover:opacity-90",
    ghost: "bg-transparent text-pine border border-line hover:bg-paper",
    danger: "bg-transparent text-red-700 border border-red-200 hover:bg-red-50",
  } as const;
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`rounded-pill px-4 py-2 text-sm font-bold transition-colors disabled:opacity-40 disabled:pointer-events-none ${tones[tone]} ${className}`}
    >
      {children}
    </button>
  );
}

export function IconButton({
  children,
  onClick,
  label,
  className = "",
}: {
  children: ReactNode;
  onClick?: () => void;
  label: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={`inline-flex h-9 w-9 items-center justify-center rounded-full text-ink-soft hover:bg-paper hover:text-pine transition-colors ${className}`}
    >
      {children}
    </button>
  );
}

export function Modal({
  open,
  onClose,
  title,
  children,
  wide = false,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  wide?: boolean;
}) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-ink/40 p-0 sm:p-6 no-print"
      onClick={onClose}
    >
      <div
        className={`bg-card w-full ${wide ? "sm:max-w-2xl" : "sm:max-w-lg"} max-h-[92vh] overflow-y-auto rounded-t-card sm:rounded-card shadow-lift p-5 sm:p-6`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-semibold text-pine">{title}</h3>
          <IconButton label="Close" onClick={onClose}>
            <X size={20} />
          </IconButton>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <label className="block mb-3">
      <span className="block text-xs font-bold text-ink-soft uppercase tracking-wide mb-1">
        {label}
      </span>
      {children}
    </label>
  );
}

export const inputCls =
  "w-full rounded-xl border border-line bg-white/70 px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-moss";

export function EmptyNote({ children }: { children: ReactNode }) {
  return (
    <p className="text-sm text-ink-soft bg-paper rounded-xl px-4 py-3">{children}</p>
  );
}
