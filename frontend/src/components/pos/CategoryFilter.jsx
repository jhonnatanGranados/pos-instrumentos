import { CATEGORIES } from '../../data/catalog.js';
import CategoryTile from '../common/CategoryTile.jsx';

export default function CategoryFilter({ value, onChange }) {
  return (
    <div role="group" aria-label="Categorías" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] xl:mx-0 xl:flex-wrap xl:overflow-visible xl:px-0">
      {[{ id: 'todas', label: 'Todas' }, ...CATEGORIES].map((c) => (
        <button
          key={c.id} type="button" aria-pressed={value === c.id} onClick={() => onChange(c.id)}
          className={`flex min-h-11 shrink-0 items-center gap-2.5 whitespace-nowrap rounded-full border py-1 pl-1 pr-3.5 text-sm font-bold transition-colors focus-visible:-outline-offset-2 ${value === c.id ? 'border-pill bg-pill text-on-pill' : 'border-line bg-surface hover:border-accent hover:text-accent'}`}
        >
          <CategoryTile id={c.id} className="size-9 rounded-full" />
          {c.label}
        </button>
      ))}
    </div>
  );
}
