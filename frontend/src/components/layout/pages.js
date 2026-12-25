import { LayoutDashboard, Package, ReceiptText, ShoppingCart, Users, Wrench } from 'lucide-react';

/** Pantallas del sistema, en el orden del menú lateral. */
export const PAGES = [
  { id: 'panel', label: 'Panel principal', icon: LayoutDashboard },
  { id: 'venta', label: 'Punto de venta', icon: ShoppingCart },
  { id: 'inventario', label: 'Inventario', icon: Package },
  { id: 'taller', label: 'Taller', icon: Wrench },
  { id: 'ventas', label: 'Historial de ventas', icon: ReceiptText },
  { id: 'clientes', label: 'Clientes', icon: Users },
];
