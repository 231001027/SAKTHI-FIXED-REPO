const axios = require('axios');

async function checkFTData() {
  try {
    console.log('Fetching data from http://localhost:8001...\n');
    const response = await axios.get('http://localhost:8001');
    const data = response.data;
    
    // Find FT department
    const ftDept = data.department.find(d => d.name === 'FT');
    console.log('✓ FT Department:', ftDept);
    
    if (ftDept) {
      // Find employees in FT department
      const ftEmployees = data.employees.filter(e => e.department_id == ftDept.id);
      console.log(`\n✓ Employees in FT department (${ftEmployees.length} total):`);
      ftEmployees.forEach(emp => {
        console.log(`  - ${emp.emp_id}: ${emp.name}`);
      });
      
      // Check deptSpecificAttendence
      console.log(`\n✓ deptSpecificAttendence for FT (ID ${ftDept.id}):`);
      const ftAttendence = data.deptSpecificAttendence[ftDept.id];
      if (ftAttendence) {
        console.log(`  Found ${ftAttendence.length} employees in deptSpecificAttendence`);
        ftAttendence.forEach(emp => {
          console.log(`  - ${emp.emp_id}: ${emp.emp_name} (${emp.attendence_details.length} trainings)`);
        });
      } else {
        console.log('  ❌ NO DATA in deptSpecificAttendence for FT department!');
      }
    } else {
      console.log('❌ FT Department not found!');
    }
    
  } catch (error) {
    console.error('Error:', error.message);
  }
}

checkFTData();
