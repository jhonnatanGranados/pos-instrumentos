/** Dato del día que lleva a la pantalla donde se atiende. */
export default function StatCard({ label, value, detail, href, alert }) {
  return (
    <a href={href} className="group block py-5 @2xl:px-6 @2xl:py-2 @2xl:first:pl-0 @4xl:px-8">
      <span className="block text-[15px] text-muted group-hover:text-ink">{label}</span>
      <span className="num mt-1 block text-[30px] @4xl:text-[38px] font-medium leading-tight tracking-[-0.035em]">{value}</span>
      <span className={`mt-1 block text-sm ${alert ? 'font-medium text-warn' : 'text-muted'}`}>{detail}</span>
    </a>
  );
}
