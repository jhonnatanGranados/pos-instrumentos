/** Dato del día que lleva a la pantalla donde se atiende. */
export default function StatCard({ icon: Icon, label, value, detail, href, alert }) {
  return (
    <a href={href} className="flex items-center gap-4 rounded-3xl border border-line bg-surface p-5 shadow-soft transition-shadow hover:shadow-lift">
      <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-navy text-cyan"><Icon size={26} aria-hidden="true" /></span>
      <span className="min-w-0">
        <span className="block text-[15px] font-semibold text-muted">{label}</span>
        <span className="num block text-[28px] font-extrabold leading-tight tracking-[-0.03em]">{value}</span>
        <span className={`block text-sm ${alert ? 'font-bold text-warn' : 'text-muted'}`}>{detail}</span>
      </span>
    </a>
  );
}
