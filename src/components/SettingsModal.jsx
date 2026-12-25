// Datos del comprobante, respaldo y reinicio de la información.

import { useState } from 'react';
import { Download, Upload } from 'lucide-react';
import { getState, isValidState, replaceState, resetToEmpty, resetToSeed, run, useStore } from '../store/store.js';
import { saveShop } from '../store/domain.js';
import { saveFile } from '../lib/files.js';
import { toDateKey } from '../lib/format.js';
import { Button, Field, Modal, useFeedback } from './ui.jsx';

export default function SettingsModal({ onClose }) {
  const { shop } = useStore();
  const { toast, confirm } = useFeedback();
  const [form, setForm] = useState(shop);
  const [errors, setErrors] = useState({});
  const bind = (key) => ({ value: form[key], error: errors[key], onChange: (e) => setForm({ ...form, [key]: e.target.value }) });

  const submit = () => {
    const out = run(saveShop, form);
    if (out.errors) return setErrors(out.errors);
    toast('Datos de la tienda guardados.');
    onClose();
  };

  const backup = async () => {
    const blob = new Blob([JSON.stringify(getState(), null, 2)], { type: 'application/json' });
    if (!(await saveFile(`respaldo-${toDateKey(new Date())}.json`, blob))) toast('No se guardó el respaldo.', 'warn');
  };

  const restore = async (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    let data = null;
    try { data = JSON.parse(await file.text()); } catch { /* se avisa abajo */ }
    if (!isValidState(data)) return toast('El archivo no es un respaldo de este sistema.', 'warn');
    const yes = await confirm({
      title: '¿Restaurar este respaldo?', action: 'Restaurar',
      text: `Reemplaza todo lo actual por ${data.products.length} productos y ${data.sales.length} ventas del archivo.`,
    });
    if (yes) { replaceState(data); toast('Respaldo restaurado.'); onClose(); }
  };

  const reset = async (empty) => {
    const yes = await confirm({
      title: empty ? '¿Empezar con la tienda vacía?' : '¿Volver a los datos de ejemplo?',
      text: 'Se borran los productos, ventas, clientes y órdenes actuales. No se puede deshacer; guarda antes un respaldo si lo necesitas.',
      action: empty ? 'Vaciar todo' : 'Cargar ejemplo',
    });
    if (!yes) return;
    if (empty) resetToEmpty(); else resetToSeed();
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
      <p className="mb-3 text-[15px] text-muted">La información vive solo en este navegador. Guarda una copia con frecuencia.</p>
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" icon={Download} onClick={backup}>Guardar respaldo</Button>
        <label className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-line px-4 text-[15px] font-semibold focus-within:outline-2 focus-within:outline-brand-ink hover:bg-sunk">
          <Upload size={18} aria-hidden="true" /> Restaurar
          <input type="file" accept="application/json,.json" onChange={restore} className="sr-only" />
        </label>
      </div>
      <h3 className="mb-3 mt-7 font-bold">Reiniciar datos</h3>
      <div className="flex flex-wrap gap-2">
        <Button variant="danger" onClick={() => reset(true)}>Empezar con la tienda vacía</Button>
        <Button variant="outline" onClick={() => reset(false)}>Cargar datos de ejemplo</Button>
      </div>
    </Modal>
  );
}
