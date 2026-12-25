import { createApp } from './app.js';
import { sequelize } from './config/database.js';
import { migrate } from './config/migrate.js';
import { seedIfNew } from './services/backup.js';

const { PORT = '3000', HOST = '0.0.0.0', WEB_DIR } = process.env;

/** Al arrancar con Docker, la base puede tardar en aceptar conexiones. */
async function waitForDatabase(attempts = 20) {
  for (let i = 1; ; i++) {
    try {
      return await sequelize.authenticate();
    } catch (error) {
      if (i === attempts) throw error;
      console.log(`Esperando la base de datos (${i}/${attempts})...`);
      await new Promise((r) => setTimeout(r, 2000));
    }
  }
}

await waitForDatabase();
await migrate();
if (await seedIfNew()) console.log('Base nueva: se cargaron los datos de ejemplo.');

const server = createApp({ webDir: WEB_DIR }).listen(Number(PORT), HOST, (error) => {
  if (error) throw error;
  console.log(`Punto de venta listo en http://localhost:${PORT}`);
});
const stop = () => server.close(async () => {
  await sequelize.close();
  process.exit(0);
});
process.on('SIGTERM', stop);
process.on('SIGINT', stop);
