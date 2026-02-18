const XLSX = require("xlsx");

const headers = ["emp_id", "name", "department", "designation"];
const sampleRows = [
  ["E001", "Employee 1", "Production", "Operator"],
  ["E002", "Employee 2", "Quality", "Inspector"],
  ["E003", "Employee 3", "Safety", "Officer"],
  ["E004", "Employee 4", "HR", "Manager"],
  ["E005", "Employee 5", "IT", "Developer"],
];

const data = [headers, ...sampleRows];
const worksheet = XLSX.utils.aoa_to_sheet(data);

// Column widths for readability
worksheet["!cols"] = [
  { wch: 10 },
  { wch: 18 },
  { wch: 14 },
  { wch: 14 },
];

const workbook = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(workbook, worksheet, "Employees");

const outputPath = "Employee_Upload_Template.xlsx";
XLSX.writeFile(workbook, outputPath);

console.log("Created:", outputPath);
console.log("Columns: emp_id, name, department, designation");
console.log("Use this file for Add Data → Employee → Upload Excel File");
