/** Dato del día que lleva a la pantalla donde se atiende. */
export default function Stat({ icon: Icon, label, value, detail, href, alert }) {
  return (
    <a href={href} className={`flex items-start gap-4 rounded-2xl p-5 transition-shadow hover:shadow-md ${alert ? 'bg-gold-soft' : 'bg-surface'}`}>
      <Icon size={22} className={`mt-0.5 shrink-0 ${alert ? 'text-warn' : 'text-brand-ink'}`} aria-hidden="true" />
      <span className="min-w-0">
        <span className="block text-[15px] font-medium">{label}</span>
        <span className="block text-[26px] font-bold leading-tight tracking-tight">{value}</span>
        <span className={`block text-sm ${alert ? 'text-ink/80' : 'text-muted'}`}>{detail}</span>
      </span>
    </a>
  );
}
