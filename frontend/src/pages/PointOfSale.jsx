// Caja: catálogo a la izquierda, carrito y cobro a la derecha.

import { useState } from 'react';
import { PackageSearch, ShoppingCart } from 'lucide-react';
import TicketModal from '../components/common/Ticket.jsx';
import { Button, Empty, SearchBox, useFeedback } from '../components/common/ui.jsx';
import Cart from '../components/pos/Cart.jsx';
import CategoryFilter from '../components/pos/CategoryFilter.jsx';
import ProductCard from '../components/pos/ProductCard.jsx';
import { TYPE } from '../data/catalog.js';
import { formatMoney, matches, normalize } from '../lib/format.js';
import { addItem } from '../store/cart.js';
import { cartTotals } from '../store/domain.js';
import { updateCart, useStore } from '../store/store.js';

export default function PointOfSale() {
  const state = useStore();
  const { toast } = useFeedback();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('todas');
  const [cartOpen, setCartOpen] = useState(false);
  const [soldId, setSoldId] = useState(null);

  const products = state.products.filter(
    (p) => (category === 'todas' || p.category === category) &&
      matches(query, p.brand, p.model, p.sku, TYPE[p.type]?.label, p.serials),
  );
  const { units, total } = cartTotals(state.products, state.cart);
  const inCart = (id) => state.cart.items.find((i) => i.productId === id)?.qty ?? 0;

  /** Enter (o un lector de códigos) agrega por SKU, por serie o el único resultado. */
  const onEnter = (e) => {
    if (e.key !== 'Enter' || !query.trim()) return;
    const q = normalize(query);
    const same = (v) => normalize(v) === q;
    const bySerial = state.products.find((p) => p.serials.some(same));
    const product = bySerial ?? state.products.find((p) => same(p.sku)) ?? (products.length === 1 ? products[0] : null);
    if (!product) return toast(products.length ? 'Hay varios resultados. Elige uno.' : 'No se encontró el producto.', 'warn');
    const serial = bySerial?.serials.find(same);
    if (serial && state.cart.items.some((i) => i.serials.includes(serial))) toast('Esa serie ya está en el carrito.', 'warn');
    else if (inCart(product.id) >= product.stock) toast('No quedan más unidades de este producto.', 'warn');
    else updateCart((c) => addItem(c, product, serial));
    setQuery('');
  };

  return (
    <div className="flex h-full">
      <section aria-label="Catálogo" className="flex min-w-0 flex-1 flex-col">
        <header className="space-y-3 px-4 pt-4 md:px-6 lg:px-8 lg:pt-6">
          <h1 className="sr-only">Punto de venta</h1>
          <SearchBox value={query} onChange={setQuery} onKeyDown={onEnter} placeholder="Buscar por nombre, marca, SKU o serie" />
          <CategoryFilter value={category} onChange={setCategory} />
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-8 pt-3 md:px-6 lg:px-8">
          {products.length ? (
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-3 lg:grid-cols-[repeat(auto-fill,minmax(200px,1fr))] lg:gap-4">
              {products.map((p) => <li key={p.id} className="flex"><ProductCard product={p} inCart={inCart(p.id)} onAdd={() => updateCart((c) => addItem(c, p))} /></li>)}
            </ul>
          ) : (
            <Empty icon={PackageSearch} title="Sin resultados">
              {state.products.length ? 'Prueba con otra palabra o cambia de categoría.' : <a href="#inventario" className="font-semibold text-accent underline">Registra tu primer producto</a>}
            </Empty>
          )}
        </div>
        {units > 0 && (
          <div className="border-t border-line bg-surface p-3 md:hidden">
            <Button variant="accent" icon={ShoppingCart} className="w-full justify-between" onClick={() => setCartOpen(true)}>
              <span className="flex-1 text-left">Ver venta ({units})</span>{formatMoney(total)}
            </Button>
          </div>
        )}
      </section>
      <aside aria-label="Carrito" className={`border-line bg-surface md:border-l max-md:fixed max-md:inset-0 max-md:z-20 md:w-[336px] md:shrink-0 xl:w-[384px] ${cartOpen ? '' : 'max-md:hidden'}`}>
        <Cart onClose={() => setCartOpen(false)} onSold={(id) => { setSoldId(id); setCartOpen(false); }} />
      </aside>
      {soldId && <TicketModal saleId={soldId} justSold onClose={() => setSoldId(null)} />}
    </div>
  );
}
