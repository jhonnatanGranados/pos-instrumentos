import { formatMoney } from '../../lib/format.js';
import ProductPhoto from '../common/ProductPhoto.jsx';
import { Empty } from '../common/ui.jsx';

export default function TopProducts({ products }) {
  if (!products.length) return <Empty title="Aún no hay ventas">Las primeras aparecerán aquí.</Empty>;
  return (
    <ol className="space-y-3">
      {products.map((p) => (
        <li key={p.productId} className="flex items-center gap-3">
          <ProductPhoto product={p} className="size-14 rounded-xl" />
          <span className="min-w-0 flex-1"><b className="block truncate font-semibold">{p.name}</b><span className="text-sm text-muted">{formatMoney(p.total)}</span></span>
          <span className="num text-right text-xl font-semibold">{p.qty}<span className="block text-[13px] font-normal text-muted">unidades</span></span>
        </li>
      ))}
    </ol>
  );
}
