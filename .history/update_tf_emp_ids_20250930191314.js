const { Pool } = require('./backend/node_modules/pg');

const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'sakthi_project_db2',
  password: 'root',
  port: 5432
});

const empIdMap = {
  'Arjun Kumar': 'TF001',
  'Divya Menon': 'TF002',
  'Suresh Babu': 'TF003',
  'Lakshmi Nair': 'TF004',
  'Ramesh Pillai': 'TF005',
  'Kavitha Rajan': 'TF006',
  'Mohan Das': 'TF007',
  'Shalini Iyer': 'TF008',
  'Prakash Reddy': 'TF009',
  'Anusha Varma': 'TF010',
  'Naveen Krishna': 'TF011',
  'Preethi Srinivas': 'TF012'
};

async function updateEmpIds() {
  try {
    console.log('Updating TF employee IDs...\n');
    
    for (const [name, empId] of Object.entries(empIdMap)) {
      const result = await pool.query(
        'UPDATE eohs_employee SET emp_id = $1 WHERE name = $2 RETURNING id, emp_id, name',
        [empId, name]
      );
      
      if (result.rows.length > 0) {
        console.log(`✓ Updated: ${name} → ${empId}`);
      } else {
        console.log(`✗ Not found: ${name}`);
      }
    }
    
    console.log('\n✅ Update complete! Check the Reports page now.');
    
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    pool.end();
  }
}

updateEmpIds();
