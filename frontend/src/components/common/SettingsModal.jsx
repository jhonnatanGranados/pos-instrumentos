// Datos del comprobante, respaldo y reinicio de la información.

import { useState } from 'react';
import { Download, Upload } from 'lucide-react';
import { downloadBackup, resetData, restoreBackup, saveShop } from '../../store/actions.js';
import { useStore } from '../../store/store.js';
import { saveFile } from '../../lib/files.js';
import { toDateKey } from '../../lib/format.js';
import { Button, Field, Modal, useFeedback } from './ui.jsx';

/** Datos de la primera versión, que se guardaban en este navegador. */
function readOldData() {
  try { return JSON.parse(localStorage.getItem('pos-instrumentos:v1')); } catch { return null; }
}

export default function SettingsModal({ onClose }) {
  const { shop } = useStore();
  const { toast, confirm } = useFeedback();
  const [form, setForm] = useState(shop);
  const [errors, setErrors] = useState({});
  const bind = (key) => ({ value: form[key], error: errors[key], onChange: (e) => setForm({ ...form, [key]: e.target.value }) });

  const [old] = useState(readOldData);
  const failed = (out) => out.errors && (toast(Object.values(out.errors)[0], 'warn'), true);

  const submit = async () => {
    const out = await saveShop(form);
    if (failed(out)) return setErrors(out.errors);
    toast('Datos de la tienda guardados.');
    onClose();
  };

  const backup = async () => {
    const out = await downloadBackup();
    if (failed(out)) return;
    saveFile(`respaldo-${toDateKey(new Date())}.json`, new Blob([JSON.stringify(out.result, null, 2)], { type: 'application/json' }));
  };

  const restore = async (data) => {
    if (!Array.isArray(data?.products) || !Array.isArray(data?.sales)) return toast('El archivo no es un respaldo de este sistema.', 'warn');
    const yes = await confirm({
      title: '¿Restaurar este respaldo?', action: 'Restaurar',
      text: `Reemplaza todo lo actual por ${data.products.length} productos y ${data.sales.length} ventas del respaldo.`,
    });
    if (!yes || failed(await restoreBackup(data))) return;
    toast('Respaldo restaurado.');
    onClose();
  };
  const restoreFile = async (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    let data = null;
    try { data = JSON.parse(await file.text()); } catch { /* se avisa abajo */ }
    restore(data);
  };

  const reset = async (empty) => {
    const yes = await confirm({
      title: empty ? '¿Empezar con la tienda vacía?' : '¿Volver a los datos de ejemplo?',
      text: 'Se borran los productos, ventas, clientes y órdenes actuales. No se puede deshacer; guarda antes un respaldo si lo necesitas.',
      action: empty ? 'Vaciar todo' : 'Cargar ejemplo',
    });
    if (!yes || failed(await resetData(empty))) return;
    toast(empty ? 'La tienda quedó vacía.' : 'Datos de ejemplo cargados.');
    onClose();
  };

  return (
    <Modal
      title="Ajustes de la tienda" onClose={onClose} onSubmit={submit}
      footer={<><Button variant="outline" onClick={onClose}>Cancelar</Button><Button type="submit">Guardar</Button></>}
    >
      <div className="space-y-4">
        <Field label="Nombre de la tienda" required {...bind('name')} />
        <Field label="Dirección" {...bind('address')} />
        <Field label="Teléfono" type="tel" hint="Estos datos salen en el encabezado del ticket." {...bind('phone')} />
      </div>
      <h3 className="mb-1 mt-7 font-bold">Respaldo</h3>
      <p className="mb-3 text-[15px] text-muted">La información está en la base de datos. Guarda una copia aparte con frecuencia.</p>
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" icon={Download} onClick={backup}>Guardar respaldo</Button>
        <label className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-line px-5 text-[15px] font-bold focus-within:outline-2 focus-within:outline-accent hover:border-accent hover:text-accent">
          <Upload size={18} aria-hidden="true" /> Restaurar
          <input type="file" accept="application/json,.json" onChange={restoreFile} className="sr-only" />
        </label>
        {old && <Button variant="outline" onClick={() => restore(old)}>Traer los datos de la versión anterior</Button>}
      </div>
      <h3 className="mb-3 mt-7 font-bold">Reiniciar datos</h3>
      <div className="flex flex-wrap gap-2">
        <Button variant="danger" onClick={() => reset(true)}>Empezar con la tienda vacía</Button>
        <Button variant="outline" onClick={() => reset(false)}>Cargar datos de ejemplo</Button>
      </div>
    </Modal>
  );
}
