import { useEffect, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { Loader2, X } from 'lucide-react';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';

export function Button({
  variant = 'primary',
  loading = false,
  className = '',
  children,
  disabled,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; loading?: boolean }) {
  const styles: Record<Variant, string> = {
    primary: 'bg-accent text-white active:bg-[#5a4b45]',
    secondary: 'bg-accent-soft text-accent active:bg-[#d8ccc2]',
    ghost: 'text-accent active:bg-accent-soft',
    danger: 'bg-danger/10 text-danger active:bg-danger/20',
  };
  return (
    <button
      {...rest}
      disabled={disabled || loading}
      className={`inline-flex h-12 items-center justify-center gap-2 rounded-2xl px-5 text-[15px] font-bold transition disabled:opacity-50 ${styles[variant]} ${className}`}
    >
      {loading && <Loader2 size={18} className="animate-spin" />}
      {children}
    </button>
  );
}

export function Chip({
  active,
  children,
  onClick,
  className = '',
}: {
  active?: boolean;
  children: ReactNode;
  onClick?: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`shrink-0 rounded-full border px-3.5 py-1.5 text-[13px] transition ${
        active ? 'border-accent bg-accent text-white' : 'border-line bg-surface text-ink active:bg-accent-soft'
      } ${className}`}
    >
      {children}
    </button>
  );
}

/** Bottom sheet موبایل‌پسند؛ با Escape و کلیک روی پس‌زمینه بسته می‌شود. */
export function Sheet({
  open,
  onClose,
  title,
  children,
  footer,
}: {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="sheet-enter relative flex max-h-[92dvh] w-full max-w-lg flex-col rounded-t-3xl bg-surface sm:rounded-3xl">
        <header className="flex items-center justify-between px-5 pb-2 pt-4">
          <h2 className="text-base font-bold">{title}</h2>
          <button onClick={onClose} aria-label="بستن" className="rounded-full p-2 text-muted active:bg-accent-soft">
            <X size={20} />
          </button>
        </header>
        <div className="flex-1 overflow-y-auto px-5 pb-4">{children}</div>
        {footer && <footer className="safe-bottom border-t border-line px-5 py-3">{footer}</footer>}
      </div>
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  hint,
  action,
}: {
  icon: ReactNode;
  title: string;
  hint?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-3 px-8 py-16 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-accent-soft text-accent">{icon}</div>
      <h3 className="font-bold">{title}</h3>
      {hint && <p className="text-sm leading-6 text-muted">{hint}</p>}
      {action}
    </div>
  );
}

export function PageHeader({
  title,
  right,
  left,
  subtitle,
}: {
  title: string;
  right?: ReactNode;
  left?: ReactNode;
  subtitle?: string;
}) {
  return (
    <header className="safe-top sticky top-0 z-20 border-b border-line/60 bg-bg/90 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-3xl items-center justify-between gap-2 px-4">
        <div className="flex min-w-0 items-center gap-2">
          {right}
          <div className="min-w-0">
            <h1 className="truncate text-lg font-bold">{title}</h1>
            {subtitle && <p className="-mt-1 truncate text-xs text-muted">{subtitle}</p>}
          </div>
        </div>
        <div className="flex items-center gap-1">{left}</div>
      </div>
    </header>
  );
}

export function Spinner({ className = '' }: { className?: string }) {
  return <Loader2 className={`animate-spin text-accent ${className}`} />;
}

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[13px] font-bold text-ink">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-muted">{hint}</span>}
    </label>
  );
}

export const inputCls =
  'h-12 w-full rounded-2xl border border-line bg-surface px-4 text-ink outline-none placeholder:text-muted/70 focus:border-accent';
