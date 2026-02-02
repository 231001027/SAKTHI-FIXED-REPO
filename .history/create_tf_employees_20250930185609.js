const XLSX = require('xlsx');

// Create TF department employees data with unique names and designations
const data = [
  ['emp_id', 'name', 'department', 'designation'],
  ['TF001', 'Arjun Kumar', 'TF', 'TF Lead Engineer'],
  ['TF002', 'Divya Menon', 'TF', 'TF Process Specialist'],
  ['TF003', 'Suresh Babu', 'TF', 'TF Quality Engineer'],
  ['TF004', 'Lakshmi Nair', 'TF', 'TF Technical Coordinator'],
  ['TF005', 'Ramesh Pillai', 'TF', 'TF Production Engineer'],
  ['TF006', 'Kavitha Rajan', 'TF', 'TF Systems Analyst'],
  ['TF007', 'Mohan Das', 'TF', 'TF Operations Manager'],
  ['TF008', 'Shalini Iyer', 'TF', 'TF Safety Officer'],
  ['TF009', 'Prakash Reddy', 'TF', 'TF Maintenance Engineer'],
  ['TF010', 'Anusha Varma', 'TF', 'TF Project Coordinator'],
  ['TF011', 'Naveen Krishna', 'TF', 'TF Design Engineer'],
  ['TF012', 'Preethi Srinivas', 'TF', 'TF Testing Specialist']
];

// Create workbook and worksheet
const wb = XLSX.utils.book_new();
const ws = XLSX.utils.aoa_to_sheet(data);

// Add worksheet to workbook
XLSX.utils.book_append_sheet(wb, ws, 'TF Employees');

// Write to file
XLSX.writeFile(wb, 'tf_employees.xlsx');

console.log('✅ TF Department Excel file created: tf_employees.xlsx');
console.log('\n📊 Sample data includes:');
console.log('   Department: TF (Technical Facilities)');
console.log('   Total Employees: 12');
console.log('   Employee IDs: TF001 to TF012');
console.log('\n👥 Employees:');
console.log('   1. Arjun Kumar - TF Lead Engineer');
console.log('   2. Divya Menon - TF Process Specialist');
console.log('   3. Suresh Babu - TF Quality Engineer');
console.log('   4. Lakshmi Nair - TF Technical Coordinator');
console.log('   5. Ramesh Pillai - TF Production Engineer');
console.log('   6. Kavitha Rajan - TF Systems Analyst');
console.log('   7. Mohan Das - TF Operations Manager');
console.log('   8. Shalini Iyer - TF Safety Officer');
console.log('   9. Prakash Reddy - TF Maintenance Engineer');
console.log('   10. Anusha Varma - TF Project Coordinator');
console.log('   11. Naveen Krishna - TF Design Engineer');
console.log('   12. Preethi Srinivas - TF Testing Specialist');
console.log('\n✨ Features:');
console.log('   ✓ All unique employee names');
console.log('   ✓ All unique designations (TF-prefixed)');
console.log('   ✓ NEW department "TF" will be auto-created');
console.log('   ✓ All designations will be auto-created');
console.log('\n📤 Ready to upload via Data Entry → Employee → Upload Excel File');
