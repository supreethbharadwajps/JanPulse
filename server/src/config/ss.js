const knex = require('knex');
const dotenv = require('dotenv');

dotenv.config();

const db = knex({
  client: 'pg',
  connection: process.env.DATABASE_URL || {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    user: process.env.DB_USER || 'janpulse',
    password: process.env.DB_PASSWORD || 'janpulse_dev',
    database: process.env.DB_NAME || 'janpulse'
  },
  migrations: {
    tableName: 'knex_migrations',
    directory: './src/db/migrations'
  },
  seeds: {
    directory: './src/db/seeds'
  }
});

module.exports = db;