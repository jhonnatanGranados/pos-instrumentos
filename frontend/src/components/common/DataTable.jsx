// Tabla ordenable. Si no cabe, cada fila se vuelve una ficha.

import { useState } from 'react';
import { ArrowDown, ArrowUp } from 'lucide-react';
import { Button } from './ui.jsx';

const PAGE = 50;

/**
 * columns: [{ id, label, render(fila), sort?(fila), align?, lead?, actions? }]
 *  - lead: encabeza la ficha en móvil     - actions: botones de la fila
 */
export default function DataTable({ columns, rows, rowClass, empty }) {
  const [sort, setSort] = useState(null);
  const [limit, setLimit] = useState(PAGE);
  if (!rows.length) return empty;

  const by = sort && columns.find((c) => c.id === sort.id)?.sort;
  const sorted = by
    ? [...rows].sort((a, b) => {
        const [x, y] = [by(a), by(b)];
        return (typeof x === 'number' ? x - y : String(x).localeCompare(String(y), 'es')) * sort.dir;
      })
    : rows;
  const visible = sorted.slice(0, limit);
  const toggle = (id) => setSort((s) => (s?.id === id ? { id, dir: -s.dir } : { id, dir: 1 }));
  const lead = columns.filter((c) => c.lead);
  const actions = columns.find((c) => c.actions);
  const rest = columns.filter((c) => !c.lead && !c.actions);

  return (
    <div className="@container">
      <div className="relative hidden overflow-x-auto @5xl:block">
        <table className="w-full text-[15px]">
          <thead>
            <tr className="border-b border-line text-left text-sm text-muted">
              {columns.map((c) => (
                <th
                  key={c.id} scope="col" className={`whitespace-nowrap px-2.5 font-semibold first:pl-6 last:pr-4 ${c.align === 'right' ? 'text-right' : ''}`}
                  aria-sort={sort?.id === c.id ? (sort.dir > 0 ? 'ascending' : 'descending') : undefined}
                >
                  {c.sort ? (
                    <button type="button" onClick={() => toggle(c.id)} className="inline-flex min-h-11 items-center gap-1 hover:text-ink">
                      {c.label}
                      {sort?.id === c.id && (sort.dir > 0 ? <ArrowUp size={14} /> : <ArrowDown size={14} />)}
                    </button>
                  ) : c.actions ? <span className="sr-only">Acciones</span> : c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visible.map((r) => (
              <tr key={r.id} className={`border-b border-line last:border-0 hover:bg-bg ${rowClass?.(r) ?? ''}`}>
                {columns.map((c) => (
                  <td key={c.id} className={`px-2.5 py-3 first:pl-6 last:pr-4 ${c.align === 'right' ? 'num whitespace-nowrap text-right' : ''}`}>
                    {c.render(r)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="divide-y divide-line @5xl:hidden">
        {visible.map((r) => (
          <li key={r.id} className={`p-4 ${rowClass?.(r) ?? ''}`}>
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 flex-1 space-y-1">{lead.map((c) => <div key={c.id}>{c.render(r)}</div>)}</div>
              {actions && <div className="-mr-2 -mt-2 shrink-0">{actions.render(r)}</div>}
            </div>
            <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-4">
              {rest.map((c) => (
                <div key={c.id} className="min-w-0">
                  <dt className="text-[13px] text-muted">{c.label}</dt>
                  <dd className="num break-words text-[15px]">{c.render(r)}</dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>
      {sorted.length > limit && (
        <div className="p-3 text-center"><Button variant="ghost" onClick={() => setLimit(limit + PAGE)}>Mostrar más ({sorted.length - limit})</Button></div>
      )}
    </div>
  );
}
