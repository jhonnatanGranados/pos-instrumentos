// Levanta todo sin Docker, en un solo proceso: PostgreSQL embebido (PGlite),
// la API y la interfaz ya compilada. Los datos quedan en la carpeta
// .pos-instrumentos del usuario: fuera de OneDrive, que podría bloquear los
// archivos de la base mientras los sincroniza.

import { existsSync, mkdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PGlite } from '@electric-sql/pglite';
import { PGLiteSocketServer } from '@electric-sql/pglite-socket';

const path = (p) => fileURLToPath(new URL(p, import.meta.url));
const webDir = path('../../frontend/dist');
if (!existsSync(webDir)) {
  console.error('Falta compilar la interfaz. Desde la carpeta principal ejecuta: npm start');
  process.exit(1);
}
const dataDir = process.env.DATA_DIR ?? join(homedir(), '.pos-instrumentos', 'pg');
mkdirSync(dataDir, { recursive: true });
const dbPort = process.env.DB_PORT ?? '5434';
const db = await PGlite.create(dataDir);
await new PGLiteSocketServer({ db, host: '127.0.0.1', port: Number(dbPort) }).start();

// PGlite atiende una sola conexión a la vez, por eso el grupo es de una.
Object.assign(process.env, {
  DB_HOST: '127.0.0.1', DB_PORT: dbPort, DB_NAME: 'postgres', DB_USER: 'postgres', DB_PASSWORD: '', DB_POOL: '1',
  PORT: process.env.PORT ?? '5173', HOST: '127.0.0.1', WEB_DIR: webDir,
});
await import('../src/server.js');
