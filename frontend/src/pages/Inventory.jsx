import { useState } from 'react';
import { PackageSearch, Pencil, Plus, Trash2 } from 'lucide-react';
import DataTable from '../components/common/DataTable.jsx';
import ProductPhoto from '../components/common/ProductPhoto.jsx';
import ProductForm from '../components/inventory/ProductForm.jsx';
import { Button, Card, Empty, IconButton, PageHeader, SearchBox, Select, StockBadge, useFeedback } from '../components/common/ui.jsx';
import { CATEGORIES, CATEGORY, TYPE, productName, stockStatus } from '../data/catalog.js';
import { formatMoney, matches } from '../lib/format.js';
import { deleteProduct } from '../store/actions.js';
import { useStore } from '../store/store.js';

export default function Inventory() {
  const { products } = useStore();
  const { toast, confirm } = useFeedback();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState('');
  const [editing, setEditing] = useState(null); // null | 'nuevo' | producto

  const rows = products.filter((p) =>
    (!category || p.category === category) &&
    (!status || (status === 'alerta' ? stockStatus(p) !== 'disponible' : stockStatus(p) === status)) &&
    matches(query, p.brand, p.model, p.sku, TYPE[p.type]?.label, p.serials));
  const value = products.reduce((s, p) => s + p.cost * p.stock, 0);

  const remove = async (p) => {
    const yes = await confirm({ title: `¿Eliminar ${productName(p)}?`, text: 'Sale del inventario y de la caja. Las ventas anteriores se conservan.', action: 'Eliminar' });
    if (!yes) return;
    const { errors } = await deleteProduct(p.id);
    toast(errors ? Object.values(errors)[0] : 'Producto eliminado.', errors ? 'warn' : 'ok');
  };

  const columns = [
    {
      id: 'producto', label: 'Producto', lead: true, sort: productName,
      render: (p) => (
        <div className="flex items-center gap-3">
          <ProductPhoto product={p} className="h-12 w-16 rounded-lg" />
          <div className="min-w-0"><p className="text-sm text-muted">{p.brand}</p><p className="font-semibold leading-snug">{p.model}</p></div>
        </div>
      ),
    },
    { id: 'sku', label: 'SKU', sort: (p) => p.sku, render: (p) => <span className="whitespace-nowrap">{p.sku}</span> },
    { id: 'categoria', label: 'Categoría', sort: (p) => CATEGORY[p.category].label, render: (p) => CATEGORY[p.category].label },
    {
      id: 'serie', label: 'Número de serie',
      render: (p) => !p.serials.length ? <span className="text-muted">No aplica</span> : (
        <details className="text-sm">
          <summary className="list-none whitespace-nowrap">{p.serials[0]}{p.serials.length > 1 && <span className="ml-1 font-semibold text-brand-ink">+{p.serials.length - 1}</span>}</summary>
          {p.serials.slice(1).map((s) => <div key={s} className="whitespace-nowrap">{s}</div>)}
        </details>
      ),
    },
    { id: 'condicion', label: 'Estado', sort: (p) => p.condition, render: (p) => <span className="whitespace-nowrap">{p.condition}</span> },
    { id: 'stock', label: 'Stock', sort: (p) => p.stock, render: (p) => <span className="flex items-center gap-2"><b className="num min-w-5">{p.stock}</b><StockBadge status={stockStatus(p)} /></span> },
    { id: 'costo', label: 'Costo', align: 'right', sort: (p) => p.cost, render: (p) => formatMoney(p.cost) },
    { id: 'precio', label: 'Venta', align: 'right', sort: (p) => p.price, render: (p) => <b>{formatMoney(p.price)}</b> },
    {
      id: 'acciones', actions: true,
      render: (p) => (
        <div className="flex justify-end">
          <IconButton icon={Pencil} label={`Editar ${productName(p)}`} onClick={() => setEditing(p)} />
          <IconButton icon={Trash2} label={`Eliminar ${productName(p)}`} onClick={() => remove(p)} />
        </div>
      ),
    },
  ];

  return (
    <div className="mx-auto max-w-[1440px] p-4 lg:p-6">
      <PageHeader title="Inventario" detail={`${products.length} productos, ${formatMoney(value)} invertidos a precio de costo`}>
        <Button icon={Plus} onClick={() => setEditing('nuevo')}>Nuevo producto</Button>
      </PageHeader>
      <div className="mb-3 grid grid-cols-2 gap-2 md:grid-cols-[1fr_220px_190px]">
        <SearchBox value={query} onChange={setQuery} placeholder="Buscar por nombre, SKU o serie" className="max-md:col-span-2" />
        <Select label="Categoría" value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">Todas las categorías</option>{CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
        </Select>
        <Select label="Existencias" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">Toda existencia</option><option value="disponible">Disponible</option><option value="bajo">Stock bajo</option><option value="agotado">Agotado</option><option value="alerta">Por reabastecer</option>
        </Select>
      </div>
      <Card className="overflow-hidden">
        <DataTable columns={columns} rows={rows} empty={<Empty icon={PackageSearch} title={products.length ? 'Sin resultados' : 'Aún no hay productos'}>{products.length ? 'Cambia la búsqueda o los filtros.' : 'Registra el primero para empezar a vender.'}</Empty>} />
      </Card>
      {editing && <ProductForm product={editing === 'nuevo' ? null : editing} onClose={() => setEditing(null)} />}
    </div>
  );
}
