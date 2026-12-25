// Conexión a PostgreSQL. Los datos de acceso llegan por variables de entorno.

import { Sequelize } from 'sequelize';

const { DB_HOST = '127.0.0.1', DB_PORT = '5432', DB_NAME = 'pos', DB_USER = 'pos', DB_PASSWORD = '', DB_POOL = '10', DB_LOG } = process.env;

export const sequelize = new Sequelize(DB_NAME, DB_USER, DB_PASSWORD, {
  host: DB_HOST,
  port: Number(DB_PORT),
  dialect: 'postgres',
  logging: DB_LOG ? console.log : false,
  pool: { max: Number(DB_POOL) },
  define: { underscored: true, timestamps: false },
});
