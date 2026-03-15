require('dotenv').config();

let pool = null;
let dbEnabled = false;

if (process.env.DATABASE_URL) {
  try {
    const { Pool } = require('pg');
    pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: { rejectUnauthorized: false },
    });
    dbEnabled = true;
  } catch (error) {
    console.warn('PostgreSQL support not available, falling back to local JSON storage.', error.message);
    pool = null;
    dbEnabled = false;
  }
}

module.exports = { pool, dbEnabled };
