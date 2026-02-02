const { Pool } = require('./backend/node_modules/pg');

const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'sakthi_project_db2',
  password: 'root',
  port: 5432
});

async function checkTFEmployees() {
  try {
    console.log('Checking TF employees in database...\n');
    
    const result = await pool.query(`
      SELECT id, emp_id, name, department_id 
      FROM eohs_employee 
      WHERE name IN ('Arjun Kumar', 'Divya Menon', 'Suresh Babu', 'Lakshmi Nair', 'Ramesh Pillai')
      ORDER BY id DESC 
      LIMIT 10
    `);
    
    console.log('TF Employees found:', result.rows.length);
    console.table(result.rows);
    
    if (result.rows.length > 0 && !result.rows[0].emp_id) {
      console.log('\n⚠️  WARNING: emp_id is NULL for these employees!');
      console.log('This means the Excel upload did not save emp_id values.');
    }
    
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    pool.end();
  }
}

checkTFEmployees();
