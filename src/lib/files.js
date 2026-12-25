// Guardar archivos e imprimir, tanto en un navegador normal como dentro de
// un artefacto de claude.ai (donde window.print y las descargas directas
// están bloqueadas y se usa su propia función de descarga).

export const isEmbedded = () => typeof window.claude?.use === 'function';

/** Devuelve true si el archivo se ofreció al usuario, false si no fue posible. */
export async function saveFile(filename, blob) {
  if (isEmbedded()) {
    const downloads = await window.claude.use('downloads');
    if (!downloads) return false;
    try {
      await downloads.save({ filename, data: blob });
      return true;
    } catch {
      return false;
    }
  }
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement('a'), { href: url, download: filename });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
  return true;
}
