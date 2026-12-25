import { REPAIR } from '../../data/catalog.js';
import { Badge } from '../common/ui.jsx';

const TONE = { recibido: 'neutral', reparacion: 'brand', listo: 'ok', entregado: 'neutral' };
export default function RepairBadge({ status }) {
  return <Badge tone={TONE[status]}>{REPAIR[status].label}</Badge>;
}
