import { CATEGORIES } from '../../data/catalog.js';

export default function CategoryFilter({ value, onChange }) {
  return (
    <div role="group" aria-label="Categorías" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 lg:-mx-6 lg:px-6">
      {[{ id: 'todas', label: 'Todas' }, ...CATEGORIES].map((c) => (
        <button
          key={c.id} type="button" aria-pressed={value === c.id} onClick={() => onChange(c.id)}
          className={`min-h-11 shrink-0 whitespace-nowrap rounded-full px-4 text-[15px] font-semibold transition-colors ${value === c.id ? 'bg-ink text-bg' : 'bg-surface hover:bg-sunk'}`}
        >
          {c.label}
        </button>
      ))}
    </div>
  );
}
