const XLSX = require('xlsx');

// Create FT department employees data with UNIQUE designations
const data = [
  ['emp_id', 'name', 'department', 'designation'],
  ['FT001', 'Rajesh Kumar', 'FT', 'FT Senior Engineer'],
  ['FT002', 'Priya Sharma', 'FT', 'FT Engineer'],
  ['FT003', 'Arun Patel', 'FT', 'FT Technical Lead'],
  ['FT004', 'Sneha Reddy', 'FT', 'FT Assistant Engineer'],
  ['FT005', 'Vijay Singh', 'FT', 'FT Project Engineer'],
  ['FT006', 'Anjali Verma', 'FT', 'FT Senior Specialist'],
  ['FT007', 'Karthik Iyer', 'FT', 'FT Junior Engineer'],
  ['FT008', 'Deepika Nair', 'FT', 'FT Technical Specialist'],
  ['FT009', 'Ravi Shankar', 'FT', 'FT Process Engineer'],
  ['FT010', 'Meera Krishnan', 'FT', 'FT Technical Manager']
];

// Create workbook and worksheet
const wb = XLSX.utils.book_new();
const ws = XLSX.utils.aoa_to_sheet(data);

// Add worksheet to workbook
XLSX.utils.book_append_sheet(wb, ws, 'FT Employees');

// Write to file
XLSX.writeFile(wb, 'ft_employees_v2.xlsx');

console.log('✓ FT Department Excel file created: ft_employees_v2.xlsx');
console.log('\nFT Department Employees (with unique designations):');
console.log('- 10 employees total');
console.log('- Department: FT');
console.log('- All designations have "FT" prefix to avoid conflicts');
console.log('\n📋 Employee List:');
data.slice(1).forEach((emp, idx) => {
  console.log(`  ${idx + 1}. ${emp[1]} (${emp[0]}) - ${emp[3]}`);
});
console.log('\n✨ This file will work without designation conflicts!');
console.log('\n📤 To upload:');
console.log('  1. Go to: Data Entry → Employee');
console.log('  2. Upload ft_employees_v2.xlsx');
console.log('  3. Click "Upload Excel"');
