import { CATEGORIES } from '../../data/catalog.js';

export default function CategoryFilter({ value, onChange }) {
  return (
    <div role="group" aria-label="Categorías" className="-mx-4 flex gap-6 overflow-x-auto border-b border-line px-4 [scrollbar-width:none] lg:-mx-8 lg:px-8">
      {[{ id: 'todas', label: 'Todas' }, ...CATEGORIES].map((c) => (
        <button
          key={c.id} type="button" aria-pressed={value === c.id} onClick={() => onChange(c.id)}
          className={`min-h-11 shrink-0 whitespace-nowrap border-b-2 text-[15px] font-medium transition-colors focus-visible:-outline-offset-2 ${value === c.id ? 'border-ink text-ink' : 'border-transparent text-muted hover:text-ink'}`}
        >
          {c.label}
        </button>
      ))}
    </div>
  );
}
