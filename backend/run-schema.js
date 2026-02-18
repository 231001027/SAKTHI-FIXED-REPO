#!/usr/bin/env node
/**
 * Creates main (IATF) tables in sakthi_project_db2 if they don't exist.
 * Run once after database is created: node run-schema.js
 */
require('dotenv').config();
const sql = require('mssql');
const path = require('path');
const fs = require('fs');

const config = {
  user: process.env.DB_USER || 'sa',
  password: process.env.DB_PASSWORD || 'SakthiPass123@',
  server: process.env.DB_SERVER || 'localhost',
  database: process.env.DB_NAME || 'sakthi_project_db2',
  port: parseInt(process.env.DB_PORT || '1433'),
  options: {
    encrypt: process.env.DB_ENCRYPT === 'true',
    trustServerCertificate: process.env.DB_ENCRYPT !== 'true',
    enableArithAbort: true,
  },
  connectionTimeout: 15000,
  requestTimeout: 60000,
};

async function run() {
  const dbDir = path.join(__dirname, '..', 'db');
  const files = ['sakthi_mssql.sql', 'eohs_mssql.sql', 'iatf_mssql.sql'];

  console.log('Connecting to', config.server + ':' + config.port, 'database:', config.database);
  let pool;
  try {
    pool = await sql.connect(config);
    for (const file of files) {
      const schemaPath = path.join(dbDir, file);
      if (!fs.existsSync(schemaPath)) {
        console.log('Skipping (not found):', file);
        continue;
      }
      const schemaSql = fs.readFileSync(schemaPath, 'utf8');
      console.log('Running', file, '...');
      await pool.request().query(schemaSql);
    }
    console.log('Schema applied successfully (main + EOHS + IATF tables).');
  } catch (err) {
    console.error('Error:', err.message);
    process.exit(1);
  } finally {
    if (pool) await pool.close();
  }
  process.exit(0);
}

run();
