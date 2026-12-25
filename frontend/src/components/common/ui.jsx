// Piezas básicas de la interfaz, compartidas por todas las pantallas.

import { createContext, useCallback, useContext, useEffect, useId, useRef, useState } from 'react';
import { AlertTriangle, CheckCircle2, CircleAlert, CircleX, Search, X } from 'lucide-react';

const cx = (...c) => c.filter(Boolean).join(' ');

const BUTTON = {
  primary: 'bg-brand text-white hover:bg-brand-hover',
  gold: 'bg-gold text-[#1c1d22] hover:brightness-95',
  outline: 'border border-line bg-surface text-ink hover:bg-sunk',
  ghost: 'text-ink hover:bg-sunk',
  danger: 'bg-bad-soft text-bad hover:brightness-95',
};

export function Button({ variant = 'primary', icon: Icon, className, children, ...props }) {
  return (
    <button
      type="button"
      className={cx(
        'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 text-[15px] font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-45',
        BUTTON[variant], className,
      )}
      {...props}
    >
      {Icon && <Icon size={18} aria-hidden="true" />}
      {children}
    </button>
  );
}

export function IconButton({ icon: Icon, label, className, ...props }) {
  return (
    <button
      type="button" aria-label={label} title={label}
      className={cx('inline-grid size-11 shrink-0 place-items-center rounded-lg text-muted transition-colors hover:bg-sunk hover:text-ink disabled:opacity-35', className)}
      {...props}
    >
      <Icon size={19} aria-hidden="true" />
    </button>
  );
}

const CONTROL =
  'w-full rounded-lg border bg-surface px-3 text-base text-ink placeholder:text-muted/70 focus:outline-2 focus:outline-offset-0 focus:outline-brand-ink';

/**
 * Campo de formulario con etiqueta, ayuda y error enlazados para lectores de
 * pantalla. `as` permite usar input, select o textarea.
 */
export function Field({ label, error, hint, as: Tag = 'input', className, required, children, ...props }) {
  const id = useId();
  const note = error || hint;
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1 block text-sm font-medium">
        {label}
        {required && <span className="text-bad" aria-hidden="true"> *</span>}
      </label>
      <Tag
        id={id} aria-invalid={Boolean(error)} aria-describedby={note ? `${id}-n` : undefined} aria-required={required}
        className={cx(CONTROL, Tag === 'textarea' ? 'min-h-24 py-2' : 'h-11', error ? 'border-bad' : 'border-line')}
        {...props}
      >
        {children}
      </Tag>
      {note && <p id={`${id}-n`} className={cx('mt-1 text-[13px]', error ? 'text-bad' : 'text-muted')}>{note}</p>}
    </div>
  );
}

export function SearchBox({ value, onChange, placeholder, className, ...props }) {
  return (
    <div className={cx('relative', className)}>
      <Search size={19} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" aria-hidden="true" />
      <input
        type="text" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder}
        autoComplete="off" className={cx(CONTROL, 'h-11 border-line pl-10 pr-11')} {...props}
      />
      {value && <IconButton icon={X} label="Limpiar búsqueda" onClick={() => onChange('')} className="absolute right-0 top-0" />}
    </div>
  );
}

export function Select({ label, className, children, ...props }) {
  return (
    <select aria-label={label} className={cx(CONTROL, 'h-11 border-line', className)} {...props}>
      {children}
    </select>
  );
}

/** Grupo de opciones donde solo una está activa (método de pago, vistas...). */
export function Segmented({ label, options, value, onChange, className }) {
  return (
    <div role="group" aria-label={label} className={cx('flex rounded-lg bg-sunk p-1', className)}>
      {options.map((o) => (
        <button
          key={o.id} type="button" aria-pressed={value === o.id} onClick={() => onChange(o.id)}
          className={cx(
            'min-h-10 flex-1 rounded-md px-2 text-sm font-semibold transition-colors',
            value === o.id ? 'bg-surface text-ink shadow-sm' : 'text-muted hover:text-ink',
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

const TONES = {
  ok: ['bg-ok-soft text-ok', CheckCircle2],
  warn: ['bg-warn-soft text-warn', CircleAlert],
  bad: ['bg-bad-soft text-bad', CircleX],
  brand: ['bg-brand-soft text-brand-ink', null],
  neutral: ['bg-sunk text-muted', null],
};

export function Badge({ tone = 'neutral', children }) {
  const [style, Icon] = TONES[tone];
  return (
    <span className={cx('inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[13px] font-semibold', style)}>
      {Icon && <Icon size={14} aria-hidden="true" />}
      {children}
    </span>
  );
}

const STOCK = { disponible: ['ok', 'Disponible'], bajo: ['warn', 'Stock bajo'], agotado: ['bad', 'Agotado'] };
export const StockBadge = ({ status }) => <Badge tone={STOCK[status][0]}>{STOCK[status][1]}</Badge>;

/** Ventana sobre <dialog>: el navegador se ocupa del foco y de la tecla Esc. */
export function Modal({ title, onClose, children, footer, size = 'max-w-lg', onSubmit }) {
  const ref = useRef(null);
  const titleId = useId();
  const busy = useRef(false);
  /** Mientras el servidor responde se ignoran más envíos: evita duplicados. */
  const submit = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (busy.current) return;
    busy.current = true;
    try { await onSubmit(e); } finally { busy.current = false; }
  };
  useEffect(() => {
    const el = ref.current;
    if (!el.open) el.showModal();
    return () => el.close();
  }, []);
  const Body = onSubmit ? 'form' : 'div';
  return (
    <dialog
      ref={ref} aria-labelledby={titleId}
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      className={cx('m-auto max-h-[92dvh] w-[calc(100%-1.5rem)] overflow-hidden rounded-2xl bg-surface text-ink shadow-2xl', size)}
    >
      <Body
        className="flex max-h-[92dvh] flex-col" noValidate={onSubmit ? true : undefined}
        onSubmit={onSubmit && submit}
      >
        <header className="flex items-center justify-between gap-3 py-3 pl-5 pr-3">
          <h2 id={titleId} className="text-xl font-bold">{title}</h2>
          <IconButton icon={X} label="Cerrar" onClick={onClose} />
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-5">{children}</div>
        {footer && <footer className="flex flex-wrap justify-end gap-2 border-t border-line px-5 py-3">{footer}</footer>}
      </Body>
    </dialog>
  );
}

export function Empty({ icon: Icon, title, children }) {
  return (
    <div className="grid place-items-center gap-2 px-6 py-12 text-center">
      {Icon && <Icon size={32} className="text-muted" aria-hidden="true" />}
      <p className="font-semibold">{title}</p>
      {children && <div className="max-w-sm text-[15px] text-muted">{children}</div>}
    </div>
  );
}

export function PageHeader({ title, detail, children }) {
  return (
    <header className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
      <div>
        <h1 className="text-[28px] font-bold leading-tight tracking-tight">{title}</h1>
        {detail && <p className="mt-0.5 text-[15px] text-muted">{detail}</p>}
      </div>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </header>
  );
}

export const Card = ({ className, ...props }) => (
  <section className={cx('rounded-2xl bg-surface', className)} {...props} />
);

/* ---------- Avisos y confirmaciones ---------- */

const FeedbackContext = createContext(null);
/** `toast(texto, tono)` muestra un aviso; `await confirm({...})` pregunta. */
export const useFeedback = () => useContext(FeedbackContext);

export function FeedbackProvider({ children }) {
  const [toast, setToast] = useState(null);
  const [question, setQuestion] = useState(null);
  const timer = useRef(0);
  const toastRef = useRef(null);
  // Como popover, el aviso queda por encima de cualquier ventana abierta.
  useEffect(() => {
    if (toast) toastRef.current?.showPopover?.();
  }, [toast]);

  const showToast = useCallback((text, tone = 'ok') => {
    clearTimeout(timer.current);
    setToast({ text, tone, at: Date.now() });
    timer.current = setTimeout(() => setToast(null), 3500);
  }, []);
  const confirm = useCallback((q) => new Promise((resolve) => setQuestion({ ...q, resolve })), []);
  const answer = (yes) => { question.resolve(yes); setQuestion(null); };

  return (
    <FeedbackContext.Provider value={{ toast: showToast, confirm }}>
      {children}
      {question && (
        <Modal
          title={question.title} onClose={() => answer(false)} size="max-w-md"
          footer={<>
            <Button variant="outline" onClick={() => answer(false)}>Cancelar</Button>
            <Button variant="danger" onClick={() => answer(true)}>{question.action}</Button>
          </>}
        >
          <p className="text-muted">{question.text}</p>
        </Modal>
      )}
      <div role="status">
        {toast && (
          <p key={toast.at} ref={toastRef} popover="manual" className="pointer-events-none fixed inset-x-0 bottom-auto top-4 z-50 m-0 mx-auto w-fit max-w-[calc(100%-2rem)] items-center gap-2 [&:popover-open]:flex rounded-xl bg-[#1f2128] px-4 py-3 text-[15px] font-medium text-white shadow-xl ring-1 ring-white/15">
            {toast.tone === 'ok'
              ? <CheckCircle2 size={19} className="shrink-0 text-[#86dba6]" aria-hidden="true" />
              : <AlertTriangle size={19} className="shrink-0 text-[#f0a81c]" aria-hidden="true" />}
            {toast.text}
          </p>
        )}
      </div>
    </FeedbackContext.Provider>
  );
}
