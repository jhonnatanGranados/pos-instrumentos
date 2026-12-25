// Pie de página: datos de la tienda y créditos de las fotos.

export default function Footer({ shop, onCredits }) {
  return (
    <footer className="mt-auto flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-t border-line px-4 py-3 text-sm text-muted lg:px-6">
      <address className="not-italic">{[shop.name, shop.address, shop.phone && `Tel. ${shop.phone}`].filter(Boolean).join(' · ')}</address>
      <button type="button" onClick={onCredits} className="min-h-10 underline hover:text-ink">Créditos de las fotos</button>
    </footer>
  );
}
