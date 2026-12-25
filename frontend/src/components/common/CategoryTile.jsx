import InstrumentArt from './InstrumentArt.jsx';

const ART = { todas: 'acoustic', cuerdas: 'electric', teclados: 'keyboard', percusion: 'drums', viento: 'trumpet', audio: 'mic', accesorios: 'picks' };

/** Instrumento sobre fondo de escenario que representa a una categoría. */
export default function CategoryTile({ id, className = '' }) {
  return (
    <span className={`halo grid shrink-0 place-items-center overflow-hidden ${className}`}>
      <InstrumentArt art={ART[id]} className="size-[66%]" />
    </span>
  );
}
