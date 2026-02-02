const XLSX = require('xlsx');

// Create sample employee data
const data = [
  ['emp_id', 'name', 'department', 'designation'],
  ['EMP001', 'John Doe', 'Safety Department', 'Safety Manager'],
  ['EMP002', 'Jane Smith', 'Quality Department', 'Quality Inspector'],
  ['EMP003', 'Bob Johnson', 'Production Department', 'Production Lead'],
  ['EMP004', 'Alice Williams', 'HR Department', 'HR Executive'],
  ['EMP005', 'Charlie Brown', 'IT Department', 'System Administrator'],
  ['200', 'vikki', 'IT', 'test']
];

// Create workbook and worksheet
const wb = XLSX.utils.book_new();
const ws = XLSX.utils.aoa_to_sheet(data);

// Add some styling (column widths)
ws['!cols'] = [
  { wch: 12 },  // emp_id
  { wch: 20 },  // name
  { wch: 25 },  // department
  { wch: 25 }   // designation
];

// Append worksheet to workbook
XLSX.utils.book_append_sheet(wb, ws, 'Employees');

// Write to file
XLSX.writeFile(wb, 'employee_sample.xlsx');

console.log('✓ Sample Excel file created: employee_sample.xlsx');
console.log('\nSample data includes:');
console.log('- 6 employees');
console.log('- Departments: Safety, Quality, Production, HR, IT');
console.log('- Various designations + test designation');
console.log('\n✨ NEW: Added vikki (emp_id: 200, IT Department, test designation)');
console.log('\nNote: New departments and designations will be created automatically!');
