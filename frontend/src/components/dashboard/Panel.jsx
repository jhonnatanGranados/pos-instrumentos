import { Card } from '../common/ui.jsx';

/** Recuadro del panel principal con título y, si hace falta, un enlace. */
export default function Panel({ title, link, href, children, className = '' }) {
  return (
    <Card className={`p-6 ${className}`}>
      <header className="mb-5 flex items-baseline justify-between gap-3">
        <h2 className="text-xl font-extrabold tracking-tight">{title}</h2>
        {link && <a href={href} className="shrink-0 py-1 text-sm font-bold text-accent hover:underline">{link}</a>}
      </header>
      {children}
    </Card>
  );
}
