import { useState } from 'react';
import { TYPE } from '../../data/catalog.js';
import InstrumentArt from './InstrumentArt.jsx';

/**
 * Foto del producto. Si no tiene, o no se puede cargar, muestra la ilustración
 * de su tipo. El fondo claro iguala las fotos recortadas sobre blanco. Es decorativa: el nombre siempre está escrito al lado.
 */
export default function ProductPhoto({ product: p, className = '' }) {
  const [broken, setBroken] = useState(null);
  const file = p.photo?.file;
  return (
    <span className={`grid shrink-0 place-items-center overflow-hidden bg-photo ${className}`}>
      {file && broken !== file
        ? <img src={`/fotos/${file}`} alt="" loading="lazy" width="640" height="480" onError={() => setBroken(file)} className="size-full object-cover mix-blend-multiply" />
        : <InstrumentArt art={TYPE[p.type]?.art} seed={p.sku} className="size-4/5" />}
    </span>
  );
}
