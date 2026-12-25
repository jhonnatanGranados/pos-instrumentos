import { Card } from '../common/ui.jsx';

/** Recuadro del panel principal con título y, si hace falta, un enlace. */
export default function Panel({ title, link, href, children, className = '' }) {
  return (
    <Card className={`p-5 ${className}`}>
      <header className="mb-4 flex items-baseline justify-between gap-3">
        <h2 className="text-lg font-bold">{title}</h2>
        {link && <a href={href} className="shrink-0 py-1 text-sm font-semibold text-brand-ink hover:underline">{link}</a>}
      </header>
      {children}
    </Card>
  );
}
