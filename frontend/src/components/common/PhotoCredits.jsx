import { useStore } from '../../store/store.js';
import { productName } from '../../data/catalog.js';
import { Modal } from './ui.jsx';

/** Autoría de las fotos: sus licencias libres piden mencionarla. */
export default function PhotoCredits({ onClose }) {
  const products = useStore().products.filter((p) => p.photo);
  return (
    <Modal title="Créditos de las fotos" onClose={onClose}>
      <p className="mb-3 text-[15px] text-muted">
        Fotos de Wikimedia Commons, recortadas y reducidas. Son de referencia: algunas muestran un modelo parecido, no el exacto.
      </p>
      <ul className="divide-y divide-line">
        {products.map((p) => (
          <li key={p.id} className="py-2 text-[15px]">
            <a href={p.photo.source} target="_blank" rel="noreferrer" className="font-semibold text-brand-ink underline">{productName(p)}</a>
            <span className="block break-words text-sm text-muted">
              {p.photo.author}. {p.photo.licenseUrl
                ? <a href={p.photo.licenseUrl} target="_blank" rel="noreferrer" className="underline">{p.photo.license}</a>
                : p.photo.license}
            </span>
          </li>
        ))}
      </ul>
    </Modal>
  );
}
