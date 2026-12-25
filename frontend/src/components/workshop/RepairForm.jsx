import { useState } from 'react';
import { UserPlus } from 'lucide-react';
import { REPAIR_STATUS } from '../../data/catalog.js';
import { addDays, toDateKey } from '../../lib/format.js';
import { saveRepair } from '../../store/actions.js';
import { useStore } from '../../store/store.js';
import { Button, Field, IconButton, Modal, useFeedback } from '../common/ui.jsx';
import CustomerForm from '../customers/CustomerForm.jsx';

/** Alta y edición de órdenes de servicio. */
export default function RepairForm({ repair, onClose }) {
  const { customers } = useStore();
  const { toast } = useFeedback();
  const [errors, setErrors] = useState({});
  const [newCustomer, setNewCustomer] = useState(false);
  const [form, setForm] = useState(repair ?? {
    customerId: '', instrument: '', description: '', cost: '', dueDate: toDateKey(addDays(new Date(), 7)), status: 'recibido',
  });
  const bind = (key) => ({ value: form[key], error: errors[key], onChange: (e) => setForm({ ...form, [key]: e.target.value }) });
  const submit = async () => {
    const out = await saveRepair(form);
    if (out.errors) {
      setErrors(out.errors);
      return out.errors.general && toast(out.errors.general, 'warn');
    }
    toast(repair ? 'Orden actualizada.' : `Orden ${out.result.id} registrada.`);
    onClose();
  };
  return (
    <>
      <Modal
        title={repair ? `Orden ${repair.id}` : 'Nueva orden de servicio'} onClose={onClose} onSubmit={submit}
        footer={<><Button variant="outline" onClick={onClose}>Cancelar</Button><Button type="submit">Guardar orden</Button></>}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex items-start gap-2 sm:col-span-2">
            <Field as="select" label="Cliente" required className="min-w-0 flex-1" {...bind('customerId')}>
              <option value="">Elige un cliente</option>{customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </Field>
            <IconButton icon={UserPlus} label="Nuevo cliente" onClick={() => setNewCustomer(true)} className="mt-6 border border-line" />
          </div>
          <Field label="Instrumento" required placeholder="Guitarra Yamaha F310" className="sm:col-span-2" {...bind('instrument')} />
          <Field as="textarea" label="Trabajo a realizar" required placeholder="Calibración, cambio de parches, revisión eléctrica" className="sm:col-span-2" {...bind('description')} />
          <Field label="Costo estimado (Q)" required type="number" inputMode="decimal" min="0" step="any" {...bind('cost')} />
          <Field label="Fecha de entrega" required type="date" {...bind('dueDate')} />
          <Field as="select" label="Estado" className="sm:col-span-2" {...bind('status')}>{REPAIR_STATUS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}</Field>
        </div>
      </Modal>
      {newCustomer && <CustomerForm onClose={() => setNewCustomer(false)} onSaved={(c) => setForm((f) => ({ ...f, customerId: c.id }))} />}
    </>
  );
}
