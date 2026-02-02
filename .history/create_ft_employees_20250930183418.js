const XLSX = require('xlsx');

// Create FT department employees data
const data = [
  ['emp_id', 'name', 'department', 'designation'],
  ['FT001', 'Rajesh Kumar', 'FT', 'Senior Engineer'],
  ['FT002', 'Priya Sharma', 'FT', 'Engineer'],
  ['FT003', 'Arun Patel', 'FT', 'Technical Lead'],
  ['FT004', 'Sneha Reddy', 'FT', 'Assistant Engineer'],
  ['FT005', 'Vijay Singh', 'FT', 'Engineer'],
  ['FT006', 'Anjali Verma', 'FT', 'Senior Engineer'],
  ['FT007', 'Karthik Iyer', 'FT', 'Junior Engineer'],
  ['FT008', 'Deepika Nair', 'FT', 'Technical Specialist'],
  ['FT009', 'Ravi Shankar', 'FT', 'Engineer'],
  ['FT010', 'Meera Krishnan', 'FT', 'Senior Technical Lead']
];

// Create workbook and worksheet
const wb = XLSX.utils.book_new();
const ws = XLSX.utils.aoa_to_sheet(data);

// Add worksheet to workbook
XLSX.utils.book_append_sheet(wb, ws, 'FT Employees');

// Write to file
XLSX.writeFile(wb, 'ft_employees.xlsx');

console.log('✓ FT Department Excel file created: ft_employees.xlsx');
console.log('\nFT Department Employees:');
console.log('- 10 employees total');
console.log('- Department: FT');
console.log('- Designations: Senior Engineer, Engineer, Technical Lead, Assistant Engineer, Junior Engineer, Technical Specialist, Senior Technical Lead');
console.log('\n📋 Employee List:');
data.slice(1).forEach((emp, idx) => {
  console.log(`  ${idx + 1}. ${emp[1]} (${emp[0]}) - ${emp[3]}`);
});
console.log('\n✨ Note: The "FT" department and new designations will be created automatically when you upload this file!');
console.log('\n📤 To upload:');
console.log('  1. Go to: Data Entry → Employee → Upload section');
console.log('  2. Select "EOHS" or "IATF" system');
console.log('  3. Choose ft_employees.xlsx');
console.log('  4. Click "Upload Excel"');
