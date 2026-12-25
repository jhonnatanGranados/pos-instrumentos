// Comprobante de una venta: vista previa, impresión y PDF.

import { createPortal } from 'react-dom';
import { Ban, Download, Printer } from 'lucide-react';
import { ticketLines, ticketPdf } from '../../lib/ticket.js';
import { saveFile } from '../../lib/files.js';
import { formatMoney } from '../../lib/format.js';
import { voidSale } from '../../store/actions.js';
import { useStore } from '../../store/store.js';
import { Button, Modal, useFeedback } from './ui.jsx';

/**
 * `justSold` muestra el vuelto en grande y el botón para seguir vendiendo.
 * Sin él, funciona como consulta desde el historial y permite anular.
 */
export default function TicketModal({ saleId, justSold, onClose }) {
  const { sales, shop } = useStore();
  const { toast, confirm } = useFeedback();
  const sale = sales.find((s) => s.id === saleId);
  if (!sale) return null;
  const text = ticketLines(sale, shop).join('\n');

  const download = () => saveFile(`${sale.id}.pdf`, ticketPdf(sale, shop));

  const cancelSale = async () => {
    const yes = await confirm({
      title: `¿Anular ${sale.id}?`,
      text: 'Los productos vuelven al inventario y la garantía queda sin efecto. La venta seguirá en el historial como anulada.',
      action: 'Anular venta',
    });
    if (!yes) return;
    const { errors } = await voidSale(sale.id);
    toast(errors ? Object.values(errors)[0] : `${sale.id} anulada. Existencias devueltas.`, errors ? 'warn' : 'ok');
  };

  return (
    <>
      <Modal
        title={justSold ? 'Venta registrada' : `Ticket ${sale.id}`} onClose={onClose} size="max-w-md"
        footer={<>
          {!justSold && !sale.voided && <Button variant="danger" icon={Ban} onClick={cancelSale} className="mr-auto">Anular</Button>}
          <Button variant="outline" icon={Download} onClick={download}>PDF</Button>
          <Button variant="outline" icon={Printer} onClick={() => window.print()}>Imprimir</Button>
          {justSold && <Button onClick={onClose}>Nueva venta</Button>}
        </>}
      >
        {justSold && sale.payment === 'efectivo' && (
          <div className="mb-4 flex items-baseline justify-between rounded-2xl bg-surf px-5 py-4 text-surf-ink">
            <span className="font-medium">Vuelto</span>
            <span className="text-3xl font-semibold">{formatMoney(sale.change)}</span>
          </div>
        )}
        <div className="rounded-2xl bg-photo px-2 py-5">
          <pre className="ticket-paper mx-auto w-fit px-4 py-6 font-mono text-[11px] leading-[1.45] sm:text-xs">{text}</pre>
        </div>
      </Modal>
      {createPortal(<pre className="print-root">{text}</pre>, document.body)}
    </>
  );
}
