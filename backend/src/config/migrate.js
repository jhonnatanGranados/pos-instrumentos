// Aplica en orden los archivos .sql de /migrations que falten.

import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { SequelizeStorage, Umzug } from 'umzug';
import { sequelize } from './database.js';

const folder = fileURLToPath(new URL('../../migrations', import.meta.url));

export const migrate = () =>
  new Umzug({
    migrations: {
      glob: ['*.sql', { cwd: folder }],
      resolve: ({ name, path }) => ({
        name,
        up: async () => {
          const sql = await readFile(path, 'utf8');
          // Todo o nada: si una sentencia falla, no queda el esquema a medias.
          await sequelize.transaction((transaction) => sequelize.query(sql, { transaction }));
        },
      }),
    },
    storage: new SequelizeStorage({ sequelize, tableName: 'schema_migrations' }),
    logger: undefined,
  }).up();
