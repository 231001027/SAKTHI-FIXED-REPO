#!/usr/bin/env node
/**
 * Run a SQL query against sakthi_project_db2 using .env config.
 * Usage: node query-db.js "SELECT COUNT(*) FROM training_department"
 *    or: node query-db.js   (runs default: list table row counts)
 */
require('dotenv').config();
const sql = require('mssql');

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
  requestTimeout: 30000,
};

async function run() {
  const query = process.argv[2] || `
    SELECT 'training_department' AS tbl, COUNT(*) AS cnt FROM training_department
    UNION ALL SELECT 'training_designation', COUNT(*) FROM training_designation
    UNION ALL SELECT 'training_employee', COUNT(*) FROM training_employee
    UNION ALL SELECT 'training_trainingtype', COUNT(*) FROM training_trainingtype
    UNION ALL SELECT 'training_trainingschedule', COUNT(*) FROM training_trainingschedule
  `;
  let pool;
  try {
    pool = await sql.connect(config);
    const result = await pool.request().query(query);
    console.table(result.recordset);
  } catch (err) {
    console.error('Error:', err.message);
    process.exit(1);
  } finally {
    if (pool) await pool.close();
  }
  process.exit(0);
}

run();
