// Gráficas del panel, hechas con HTML para que se adapten y sean accesibles.

import { useState } from 'react';
import { formatDate, formatMoney, formatShort } from '../../lib/format.js';

/** Escala con marcas redondas: 0, 2.5K, 5K... */
function niceTicks(max) {
  if (!max) return [0, 500, 1000];
  const raw = max / 3;
  const pow = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * pow).find((s) => s >= raw);
  return Array.from({ length: Math.ceil(max / step) + 1 }, (_, i) => i * step);
}

const weekday = (d) => d.toLocaleDateString('es-GT', { weekday: 'short' }).replace('.', '');

export function WeekChart({ data }) {
  const [active, setActive] = useState(null);
  const ticks = niceTicks(Math.max(...data.map((d) => d.total)));
  const top = ticks.at(-1);
  const best = data.reduce((a, b) => (b.total > a.total ? b : a));
  return (
    <div className="relative">
      <div className="relative ml-11 h-56">
        {ticks.map((t) => (
          <div key={t} className="absolute inset-x-0 border-t border-line" style={{ bottom: `${(t / top) * 100}%` }}>
            <span className="num absolute -left-11 w-9 -translate-y-1/2 text-right text-[13px] text-muted">{formatShort(t)}</span>
          </div>
        ))}
        <div className="absolute inset-0 grid grid-cols-7">
          {data.map((d, i) => (
            <button
              key={d.key} type="button"
              aria-label={`${formatDate(d.date)}: ${formatMoney(d.total)} en ${d.count} ventas`}
              onMouseEnter={() => setActive(i)} onMouseLeave={() => setActive(null)} onFocus={() => setActive(i)} onBlur={() => setActive(null)}
              className="group relative flex h-full items-end justify-center px-[12%]"
            >
              <span className={`relative w-full max-w-14 rounded-lg transition-colors ${i === 6 ? 'bg-linear-to-t from-brand-deep to-brand' : 'bg-bar group-hover:bg-brand'}`} style={{ height: `${(d.total / top) * 100}%` }}>
                {/* Solo se rotula el mejor día y hoy; el resto está en el detalle. */}
                {d.total > 0 && (d === best || i === 6) && (
                  <b className="num absolute -top-5 left-1/2 -translate-x-1/2 bg-surface px-1 text-[13px] leading-4 text-ink">{formatShort(d.total)}</b>
                )}
              </span>
            </button>
          ))}
        </div>
        {active !== null && (
          <div
            className="pointer-events-none absolute top-0 z-10 whitespace-nowrap rounded-xl bg-pill px-3 py-2 text-sm text-on-pill"
            style={{ left: `${((active + 0.5) / 7) * 100}%`, translate: active < 2 ? '-20% 0' : active > 4 ? '-80% 0' : '-50% 0' }}
          >
            <b className="block">{formatMoney(data[active].total)}</b>
            {formatDate(data[active].date)}, {data[active].count} {data[active].count === 1 ? 'venta' : 'ventas'}
          </div>
        )}
      </div>
      <div className="ml-11 grid grid-cols-7 pt-2 text-center text-[13px] text-muted">
        {data.map((d, i) => <span key={d.key} className={i === 6 ? 'font-bold text-ink' : ''}>{i === 6 ? 'Hoy' : `${weekday(d.date)} ${d.date.getDate()}`}</span>)}
      </div>
      <details className="mt-3 text-sm">
        <summary className="w-fit py-1 font-semibold text-accent">Ver como tabla</summary>
        <table className="num mt-1 w-full max-w-sm">
          <thead><tr className="text-left text-muted"><th className="font-semibold">Día</th><th className="text-right font-semibold">Ventas</th><th className="text-right font-semibold">Total</th></tr></thead>
          <tbody>{data.map((d) => <tr key={d.key}><td className="py-0.5">{formatDate(d.date)}</td><td className="text-right">{d.count}</td><td className="text-right">{formatMoney(d.total)}</td></tr>)}</tbody>
        </table>
      </details>
    </div>
  );
}

export function CategoryBars({ data }) {
  const max = Math.max(...data.map((d) => d.total), 1);
  return (
    <ul className="space-y-4">
      {data.map((d) => (
        <li key={d.id} title={`${d.label}: ${formatMoney(d.total)}, ${d.units} unidades`}>
          <div className="mb-1 flex justify-between gap-3 text-[15px]">
            <span>{d.label}</span><span className="num font-semibold">{formatMoney(d.total)}</span>
          </div>
          <div className="h-2 rounded-full bg-sunk"><div className="h-2 rounded-full bg-brand" style={{ width: `${(d.total / max) * 100}%` }} /></div>
        </li>
      ))}
    </ul>
  );
}
