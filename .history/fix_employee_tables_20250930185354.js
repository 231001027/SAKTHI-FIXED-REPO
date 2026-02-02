const { Pool } = require('./backend/node_modules/pg');

const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'sakthi_project_db2',
  password: 'root',
  port: 5432
});

async function addEmpIdColumn() {
  try {
    // Add emp_id to eohs_employee
    await pool.query('ALTER TABLE eohs_employee ADD COLUMN IF NOT EXISTS emp_id VARCHAR(50);');
    console.log('✅ eohs_employee: emp_id column added');
    
    // Add emp_id to iatf_employee
    await pool.query('ALTER TABLE iatf_employee ADD COLUMN IF NOT EXISTS emp_id VARCHAR(50);');
    console.log('✅ iatf_employee: emp_id column added');
    
    console.log('\n✨ Schema fix complete! Now you can re-upload the FT employees Excel file.');
    
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    pool.end();
  }
}

addEmpIdColumn();
