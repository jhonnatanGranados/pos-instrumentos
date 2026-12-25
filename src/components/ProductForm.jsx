import { useState } from 'react';
import { CATEGORIES, CONDITIONS, TYPES, TYPE, isSerialized } from '../data/catalog.js';
import { formatMoney } from '../lib/format.js';
import { parseSerials, saveProduct } from '../store/domain.js';
import { run } from '../store/store.js';
import InstrumentArt from './InstrumentArt.jsx';
import { Button, Field, Modal, useFeedback } from './ui.jsx';

const BLANK = {
  sku: '', brand: '', model: '', type: 'guitarra-electrica', condition: 'Nuevo',
  stock: '0', minStock: '1', cost: '', price: '', warrantyMonths: '12', serials: '',
};

/** Alta y edición de productos. Los campos cambian según el tipo elegido. */
export default function ProductForm({ product, onClose }) {
  const [form, setForm] = useState(product ? { ...product, serials: product.serials.join('\n'), warrantyMonths: isSerialized(product) ? product.warrantyMonths : 12 } : BLANK);
  const [errors, setErrors] = useState({});
  const { toast } = useFeedback();
  const set = (patch) => setForm({ ...form, ...patch });
  const bind = (key) => ({ value: form[key], error: errors[key], onChange: (e) => set({ [key]: e.target.value }) });
  const number = { type: 'number', inputMode: 'numeric', min: 0 };
  const serialized = isSerialized(form);
  const margin = Number(form.price) > 0 && form.cost !== '' ? Number(form.price) - Number(form.cost) : null;

  const submit = () => {
    const out = run(saveProduct, form);
    if (out.errors) {
      setErrors(out.errors);
      return toast('Revisa los campos marcados.', 'warn');
    }
    toast(product ? 'Producto actualizado.' : 'Producto registrado.');
    onClose();
  };

  return (
    <Modal
      title={product ? 'Editar producto' : 'Nuevo producto'} onClose={onClose} onSubmit={submit} size="max-w-2xl"
      footer={<><Button variant="outline" onClick={onClose}>Cancelar</Button><Button type="submit">Guardar producto</Button></>}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex items-center gap-4 sm:col-span-2">
          <span className="grid size-20 shrink-0 place-items-center rounded-xl bg-sunk"><InstrumentArt art={TYPE[form.type].art} className="size-16" /></span>
          <Field as="select" label="Tipo de producto" required className="flex-1" {...bind('type')}>
            {CATEGORIES.map((c) => (
              <optgroup key={c.id} label={c.label}>{TYPES.filter((t) => t.category === c.id).map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}</optgroup>
            ))}
          </Field>
        </div>
        <Field label="Marca" required placeholder="Fender" {...bind('brand')} />
        <Field label="Modelo" required placeholder="Player II Stratocaster" {...bind('model')} />
        <Field label="Código o SKU" required placeholder="GE-FEN-05" {...bind('sku')} />
        <Field as="select" label="Estado" {...bind('condition')}>{CONDITIONS.map((c) => <option key={c}>{c}</option>)}</Field>
        <Field label="Precio de costo (Q)" required {...number} inputMode="decimal" step="any" {...bind('cost')} />
        <Field label="Precio de venta (Q)" required {...number} inputMode="decimal" step="any" hint={margin !== null ? `Ganancia por unidad: ${formatMoney(margin)}` : undefined} {...bind('price')} />
        <Field label="Existencia" required {...number} {...bind('stock')} />
        <Field label="Avisar cuando queden" required {...number} hint="Desde esta cantidad se marca como stock bajo." {...bind('minStock')} />
        {serialized && (
          <>
            <Field
              as="textarea" label="Números de serie" className="sm:col-span-2" placeholder={'Uno por línea'}
              hint={`${parseSerials(form.serials).length} registrados. La existencia se ajusta sola al escribirlos.`} value={form.serials} error={errors.serials}
              onChange={(e) => set({ serials: e.target.value, stock: String(parseSerials(e.target.value).length) })}
            />
            <Field label="Garantía (meses)" {...number} hint="Se emite sola al vender. Usa 0 si no lleva." {...bind('warrantyMonths')} />
          </>
        )}
      </div>
    </Modal>
  );
}
