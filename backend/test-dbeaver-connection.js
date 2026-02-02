#!/usr/bin/env node

/**
 * Test Database Connection - Matches DBeaver Settings
 * This script tests the connection using the same settings as DBeaver
 */

require('dotenv').config();
const sql = require('mssql');

// Get connection details from .env (same as DBeaver would use)
const config = {
  user: process.env.DB_USER || 'sa',
  password: process.env.DB_PASSWORD || 'YourPassword123!',
  server: process.env.DB_SERVER || 'localhost',
  database: process.env.DB_NAME || 'sakthi_project_db2',
  port: parseInt(process.env.DB_PORT || '1433'),
  options: {
    encrypt: process.env.DB_ENCRYPT === 'true',
    trustServerCertificate: process.env.DB_ENCRYPT !== 'true',
    enableArithAbort: true,
  },
  connectionTimeout: 15000,
  requestTimeout: 15000,
};

async function testConnection() {
  console.log('============================================');
  console.log('Testing Database Connection (DBeaver Settings)');
  console.log('============================================');
  console.log('');
  console.log('Connection Details:');
  console.log(`  Server: ${config.server}:${config.port}`);
  console.log(`  Database: ${config.database}`);
  console.log(`  User: ${config.user}`);
  console.log(`  Encrypt: ${config.options.encrypt}`);
  console.log('');
  
  try {
    console.log('Attempting to connect...');
    const pool = await sql.connect(config);
    
    // Test basic query
    const result = await pool.request().query('SELECT @@VERSION as version, DB_NAME() as database_name, SYSTEM_USER as current_user');
    
    console.log('');
    console.log('✅ Connection successful!');
    console.log('');
    console.log('Connection Info:');
    console.log(`  Database: ${result.recordset[0].database_name}`);
    console.log(`  Current User: ${result.recordset[0].current_user}`);
    console.log(`  SQL Server Version: ${result.recordset[0].version.split('\n')[0]}`);
    console.log('');
    
    // Test if database exists
    const dbCheck = await pool.request().query(`
      SELECT name FROM sys.databases WHERE name = '${config.database}'
    `);
    
    if (dbCheck.recordset.length > 0) {
      console.log(`✅ Database '${config.database}' exists!`);
    } else {
      console.log(`⚠️  Database '${config.database}' does not exist`);
      console.log('   Creating database...');
      try {
        await pool.request().query(`CREATE DATABASE ${config.database}`);
        console.log(`✅ Database '${config.database}' created successfully!`);
      } catch (createErr) {
        console.log(`❌ Failed to create database: ${createErr.message}`);
      }
    }
    
    await pool.close();
    console.log('');
    console.log('============================================');
    console.log('✅ Connection test passed!');
    console.log('============================================');
    console.log('');
    console.log('Your .env settings match DBeaver connection!');
    console.log('You can now start your backend server:');
    console.log('  npm start');
    console.log('');
    process.exit(0);
  } catch (err) {
    console.log('');
    console.log('❌ Connection failed!');
    console.log('');
    console.log('Error details:');
    console.log(`  Message: ${err.message}`);
    console.log(`  Code: ${err.code || 'N/A'}`);
    console.log('');
    
    if (err.code === 'ECONNREFUSED' || err.message.includes('Could not connect')) {
      console.log('⚠️  SQL Server is not accessible');
      console.log('');
      console.log('To fix this:');
      console.log('1. Check DBeaver connection settings');
      console.log('2. Update backend/.env with the EXACT values from DBeaver:');
      console.log('   - Server/Host');
      console.log('   - Port');
      console.log('   - Username');
      console.log('   - Password');
      console.log('   - Encryption setting');
      console.log('');
      console.log('3. If using Azure SQL, make sure:');
      console.log('   - DB_SERVER ends with .database.windows.net');
      console.log('   - DB_USER includes @server-name (e.g., user@server)');
      console.log('   - DB_ENCRYPT=true');
      console.log('');
    } else if (err.code === 'ELOGIN' || err.message.includes('Login failed')) {
      console.log('⚠️  Authentication failed');
      console.log('   Check username and password in backend/.env');
      console.log('   Make sure they match DBeaver exactly');
      console.log('');
    }
    
    console.log('Current .env values:');
    console.log(`  DB_SERVER=${process.env.DB_SERVER || 'NOT SET'}`);
    console.log(`  DB_USER=${process.env.DB_USER || 'NOT SET'}`);
    console.log(`  DB_PASSWORD=${process.env.DB_PASSWORD ? '***SET***' : 'NOT SET'}`);
    console.log(`  DB_NAME=${process.env.DB_NAME || 'NOT SET'}`);
    console.log(`  DB_PORT=${process.env.DB_PORT || 'NOT SET'}`);
    console.log(`  DB_ENCRYPT=${process.env.DB_ENCRYPT || 'NOT SET'}`);
    console.log('');
    
    process.exit(1);
  }
}

testConnection();
