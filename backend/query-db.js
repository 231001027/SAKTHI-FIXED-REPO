#!/usr/bin/env node
/**
 * Pull data from MSSQL (sakthi_project_db2) using .env config.
 * Usage:
 *   node query-db.js                    → show row counts for all main tables
 *   node query-db.js "SELECT * FROM training_employee"  → run custom SQL
 *   node query-db.js --data training_employee           → dump table as JSON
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

const DEFAULT_COUNTS_QUERY = `
  SELECT 'training_department' AS tbl, COUNT(*) AS cnt FROM training_department
  UNION ALL SELECT 'training_designation', COUNT(*) FROM training_designation
  UNION ALL SELECT 'training_employee', COUNT(*) FROM training_employee
  UNION ALL SELECT 'training_trainingtype', COUNT(*) FROM training_trainingtype
  UNION ALL SELECT 'training_trainingtype_department', COUNT(*) FROM training_trainingtype_department
  UNION ALL SELECT 'training_trainer', COUNT(*) FROM training_trainer
  UNION ALL SELECT 'training_trainingschedule', COUNT(*) FROM training_trainingschedule
  UNION ALL SELECT 'training_trainingnomination', COUNT(*) FROM training_trainingnomination
  UNION ALL SELECT 'training_trainingattendance', COUNT(*) FROM training_trainingattendance
  UNION ALL SELECT 'eohs_department', COUNT(*) FROM eohs_department
  UNION ALL SELECT 'eohs_designation', COUNT(*) FROM eohs_designation
  UNION ALL SELECT 'eohs_employee', COUNT(*) FROM eohs_employee
  UNION ALL SELECT 'eohs_trainingtype', COUNT(*) FROM eohs_trainingtype
  UNION ALL SELECT 'eohs_trainingtype_department', COUNT(*) FROM eohs_trainingtype_department
  UNION ALL SELECT 'eohs_trainer', COUNT(*) FROM eohs_trainer
  UNION ALL SELECT 'eohs_trainingschedule', COUNT(*) FROM eohs_trainingschedule
  UNION ALL SELECT 'eohs_trainingnomination', COUNT(*) FROM eohs_trainingnomination
  UNION ALL SELECT 'eohs_trainingattendance', COUNT(*) FROM eohs_trainingattendance
`;

async function run() {
  const arg = process.argv[2];
  const isDataDump = arg === '--data' && process.argv[3];
  const tableName = isDataDump ? process.argv[3] : null;
  const customQuery = !isDataDump && arg && !arg.startsWith('--') ? arg : null;
  const query = customQuery || (isDataDump ? `SELECT * FROM ${tableName}` : DEFAULT_COUNTS_QUERY);

  let pool;
  try {
    pool = await sql.connect(config);
    const result = await pool.request().query(query);
    if (isDataDump) {
      console.log(JSON.stringify(result.recordset, null, 2));
    } else {
      console.table(result.recordset);
    }
  } catch (err) {
    console.error('Error:', err.message);
    process.exit(1);
  } finally {
    if (pool) await pool.close();
  }
  process.exit(0);
}

run();
