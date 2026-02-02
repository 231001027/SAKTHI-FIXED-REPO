#!/usr/bin/env node

// Validation script to check if .env file has real values
require('dotenv').config();

console.log('============================================');
console.log('Validating .env File Configuration');
console.log('============================================');
console.log('');

const errors = [];
const warnings = [];

// Check if required variables are set
const required = {
  DB_SERVER: process.env.DB_SERVER,
  DB_USER: process.env.DB_USER,
  DB_PASSWORD: process.env.DB_PASSWORD,
  DB_NAME: process.env.DB_NAME,
  DB_PORT: process.env.DB_PORT,
  DB_ENCRYPT: process.env.DB_ENCRYPT,
};

// Check for placeholder values
if (!required.DB_SERVER || required.DB_SERVER.includes('your-server-name') || required.DB_SERVER.includes('example')) {
  errors.push('❌ DB_SERVER contains placeholder value. Update with your actual Azure SQL Server name.');
  console.log('❌ DB_SERVER: ' + (required.DB_SERVER || 'NOT SET'));
} else {
  console.log('✅ DB_SERVER: ' + required.DB_SERVER);
}

if (!required.DB_USER || required.DB_USER.includes('your-username') || required.DB_USER.includes('example')) {
  errors.push('❌ DB_USER contains placeholder value. Update with your actual Azure SQL username (format: username@server-name).');
  console.log('❌ DB_USER: ' + (required.DB_USER || 'NOT SET'));
} else {
  if (!required.DB_USER.includes('@')) {
    warnings.push('⚠️  DB_USER should include @server-name for Azure SQL (e.g., username@server-name)');
  }
  console.log('✅ DB_USER: ' + required.DB_USER);
}

if (!required.DB_PASSWORD || required.DB_PASSWORD.includes('your-password') || required.DB_PASSWORD.includes('example') || required.DB_PASSWORD === 'your-password') {
  errors.push('❌ DB_PASSWORD contains placeholder value. Update with your actual Azure SQL password.');
  console.log('❌ DB_PASSWORD: ' + (required.DB_PASSWORD ? '***SET (but placeholder?)***' : 'NOT SET'));
} else {
  console.log('✅ DB_PASSWORD: ***SET***');
}

if (!required.DB_NAME || required.DB_NAME === '') {
  errors.push('❌ DB_NAME is not set.');
  console.log('❌ DB_NAME: NOT SET');
} else {
  console.log('✅ DB_NAME: ' + required.DB_NAME);
}

if (!required.DB_PORT || required.DB_PORT === '') {
  warnings.push('⚠️  DB_PORT not set, using default 1433');
  console.log('⚠️  DB_PORT: NOT SET (will use 1433)');
} else {
  console.log('✅ DB_PORT: ' + required.DB_PORT);
}

if (required.DB_ENCRYPT !== 'true' && required.DB_ENCRYPT !== 'false') {
  warnings.push('⚠️  DB_ENCRYPT not set, defaulting to true (required for Azure SQL)');
  console.log('⚠️  DB_ENCRYPT: NOT SET (will use true)');
} else {
  console.log('✅ DB_ENCRYPT: ' + required.DB_ENCRYPT);
}

console.log('');

if (errors.length > 0) {
  console.log('============================================');
  console.log('❌ ERRORS FOUND - Fix Before Connecting');
  console.log('============================================');
  console.log('');
  errors.forEach(err => console.log(err));
  console.log('');
  console.log('============================================');
  console.log('📝 How to Fix:');
  console.log('============================================');
  console.log('');
  console.log('1. Edit backend/.env file:');
  console.log('   nano backend/.env');
  console.log('   or');
  console.log('   code backend/.env');
  console.log('');
  console.log('2. Replace placeholder values with your actual Azure SQL Database credentials');
  console.log('');
  console.log('3. If you don\'t have Azure SQL Database yet:');
  console.log('   - Follow: AZURE_QUICK_START.md');
  console.log('   - Or see: AZURE_SQL_SETUP.md for detailed guide');
  console.log('');
  console.log('4. Example of correct .env format:');
  console.log('   DB_SERVER=sakthi-sql-server-123.database.windows.net');
  console.log('   DB_USER=sakthiadmin@sakthi-sql-server-123');
  console.log('   DB_PASSWORD=YourActualPassword123!');
  console.log('   DB_NAME=sakthi_project_db2');
  console.log('   DB_PORT=1433');
  console.log('   DB_ENCRYPT=true');
  console.log('');
  process.exit(1);
}

if (warnings.length > 0) {
  console.log('============================================');
  console.log('⚠️  WARNINGS:');
  console.log('============================================');
  warnings.forEach(warn => console.log(warn));
  console.log('');
}

console.log('============================================');
console.log('✅ .env File Validation Passed!');
console.log('============================================');
console.log('');
console.log('You can now test the connection:');
console.log('  node test-db-connection.js');
console.log('');
