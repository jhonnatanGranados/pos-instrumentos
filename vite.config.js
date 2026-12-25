import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// `viteSingleFile` incrusta el JS y el CSS en dist/index.html, así la app
// compilada es un solo archivo que se abre con doble clic, sin servidor.
export default defineConfig({
  plugins: [react(), tailwindcss(), viteSingleFile()],
});
