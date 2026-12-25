import { useState } from 'react';
import { saveCustomer } from '../../store/actions.js';
import { Button, Field, Modal, useFeedback } from '../common/ui.jsx';

/** Alta y edición de clientes. `onSaved` recibe el cliente guardado. */
export default function CustomerForm({ customer, onClose, onSaved }) {
  const [form, setForm] = useState(customer ?? { name: '', phone: '', email: '' });
  const [errors, setErrors] = useState({});
  const { toast } = useFeedback();
  const bind = (key) => ({
    value: form[key], error: errors[key],
    onChange: (e) => setForm({ ...form, [key]: e.target.value }),
  });
  const submit = async () => {
    const out = await saveCustomer(form);
    if (out.errors) {
      setErrors(out.errors);
      return out.errors.general && toast(out.errors.general, 'warn');
    }
    toast(customer ? 'Cliente actualizado.' : 'Cliente registrado.');
    onSaved?.(out.result);
    onClose();
  };
  return (
    <Modal
      title={customer ? 'Editar cliente' : 'Nuevo cliente'} onClose={onClose} onSubmit={submit} size="max-w-md"
      footer={<><Button variant="outline" onClick={onClose}>Cancelar</Button><Button type="submit">Guardar cliente</Button></>}
    >
      <div className="space-y-4">
        <Field label="Nombre" required autoFocus {...bind('name')} />
        <Field label="Teléfono" required type="tel" inputMode="tel" placeholder="5555-0100" {...bind('phone')} />
        <Field label="Correo" type="email" inputMode="email" {...bind('email')} />
      </div>
    </Modal>
  );
}
