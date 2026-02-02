#!/usr/bin/env node
/**
 * Scans backend/uploads and adds training_trainingschedule rows for each
 * schedule id in filenames (e.g. 102f@jAttendence.pdf -> id 102) so the app
 * can show Content/Attendence/Feedback links. Uses IDENTITY_INSERT to set id.
 * Run: node sync-uploads-to-db.js
 */
require('dotenv').config();
const sql = require('mssql');
const fs = require('fs');
const path = require('path');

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

const uploadsDir = path.join(__dirname, 'uploads');

function getScheduleIdsFromFilenames() {
  if (!fs.existsSync(uploadsDir)) {
    console.log('Uploads folder not found:', uploadsDir);
    return [];
  }
  const files = fs.readdirSync(uploadsDir);
  const ids = new Set();
  const re = /^(\d+)f@j/i;
  for (const file of files) {
    const m = re.exec(file);
    if (m) ids.add(parseInt(m[1], 10));
  }
  return Array.from(ids).sort((a, b) => a - b);
}

async function run() {
  const scheduleIds = getScheduleIdsFromFilenames();
  if (scheduleIds.length === 0) {
    console.log('No schedule ids found in upload filenames (pattern: 123f@j...).');
    process.exit(0);
  }
  console.log('Found', scheduleIds.length, 'unique schedule ids in uploads:', scheduleIds.slice(0, 20).join(', ') + (scheduleIds.length > 20 ? '...' : ''));

  let pool;
  try {
    pool = await sql.connect(config);

    // Ensure at least one training type exists (name_id = 1)
    const typeCheck = await pool.request().query("SELECT id FROM training_trainingtype WHERE id = 1");
    if (typeCheck.recordset.length === 0) {
      await pool.request().query(
        "INSERT INTO training_trainingtype (name, description) VALUES (N'Upload', N'From uploads sync');"
      );
      console.log('Inserted training type id=1 for uploads.');
    }

    // Get existing schedule ids
    const existing = await pool.request().query('SELECT id FROM training_trainingschedule');
    const existingIds = new Set(existing.recordset.map((r) => Number(r.id)));
    const toInsert = scheduleIds.filter((id) => !existingIds.has(id));
    if (toInsert.length === 0) {
      console.log('All schedule ids from uploads already exist in training_trainingschedule.');
      process.exit(0);
    }
    console.log('Inserting', toInsert.length, 'schedule row(s) for ids:', toInsert.slice(0, 15).join(', ') + (toInsert.length > 15 ? '...' : ''));

    // Run IDENTITY_INSERT and all INSERTs in one batch so they use the same connection/session
    const defaultDate = '2020-01-01';
    const insertStatements = toInsert.map(
      (id) =>
        `INSERT INTO training_trainingschedule (id, tp_code, name_id, duration, from_date, to_date, training_area, trainer_id) VALUES (${id}, N'UPLOAD-${id}', 1, 1, '${defaultDate}', '${defaultDate}', N'Upload', NULL);`
    );
    const batchSql = [
      'SET IDENTITY_INSERT training_trainingschedule ON;',
      ...insertStatements,
      'SET IDENTITY_INSERT training_trainingschedule OFF;',
    ].join('\n');
    await pool.request().query(batchSql);
    console.log('Done. Added', toInsert.length, 'schedule(s). App will now show Content/Attendence/Feedback links for these ids.');
  } catch (err) {
    console.error('Error:', err.message);
    process.exit(1);
  } finally {
    if (pool) await pool.close();
  }
  process.exit(0);
}

run();
