import { PackageCheck } from 'lucide-react';
import { productName, stockStatus } from '../../data/catalog.js';
import { Badge, Empty, StockBadge } from '../common/ui.jsx';

export default function LowStock({ products }) {
  if (!products.length) return <Empty icon={PackageCheck} title="Existencias completas" />;
  return (
    <>
      <ul className="divide-y divide-line">
        {products.slice(0, 6).map((p) => (
          <li key={p.id} className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
            <span className="min-w-0"><b className="block truncate font-semibold">{productName(p)}</b><span className="text-sm text-muted">Quedan {p.stock}, mínimo {p.minStock}</span></span>
            <StockBadge status={stockStatus(p)} />
          </li>
        ))}
      </ul>
      {products.length > 6 && <p className="mt-3"><Badge>{products.length - 6} más en inventario</Badge></p>}
    </>
  );
}
