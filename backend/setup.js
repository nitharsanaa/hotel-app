require('dotenv').config();
const fs = require('fs');
const { Client } = require('pg');
async function setup() {
  const admin = new Client({ database: 'postgres' });
  await admin.connect();
  const found = await admin.query('SELECT 1 FROM pg_database WHERE datname = $1', [process.env.PGDATABASE]);
  if (!found.rowCount) await admin.query(`CREATE DATABASE ${process.env.PGDATABASE}`);
  await admin.end();
  const db = new Client();
  await db.connect();
  await db.query(fs.readFileSync('schema.sql', 'utf8'));
  console.log('Database ready');
  await db.end();
}
setup().catch((err) => console.log('ERROR:', err.message));