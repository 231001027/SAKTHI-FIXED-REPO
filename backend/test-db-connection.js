#!/usr/bin/env node

require('dotenv').config(); // Load environment variables from .env file
const sql = require('mssql');

// MS SQL Server Configuration
// Update these values based on your SQL Server setup
const config = {
  user: process.env.DB_USER || 'sa',
  password: process.env.DB_PASSWORD || 'YourPassword123!',
  server: process.env.DB_SERVER || 'localhost',
  database: process.env.DB_NAME || 'sakthi_project_db2',
  port: parseInt(process.env.DB_PORT || '1433'),
  options: {
    encrypt: process.env.DB_ENCRYPT === 'true', // Use true for Azure SQL
    trustServerCertificate: process.env.DB_ENCRYPT !== 'true', // For local/remote development
    enableArithAbort: true,
  },
  connectionTimeout: 15000,
  requestTimeout: 15000,
};

async function testConnection() {
  console.log('============================================');
  console.log('Testing MS SQL Server Connection');
  console.log('============================================');
  console.log('');
  
  // Validate configuration first
  // Check if this is a local SQL Server connection
  const isLocalServer = config.server === 'localhost' || config.server === '127.0.0.1';
  
  // For local server, only check for actual placeholder values
  // For Azure/remote server, check for placeholder patterns
  const hasPlaceholders = 
    !config.server || config.server.trim() === '' ||
    (!isLocalServer && (
      config.server.includes('your-server-name') || 
      config.server.includes('example')
    )) ||
    config.user.includes('your-username') || 
    config.user.includes('example') ||
    (config.user.endsWith('@') && !isLocalServer) ||  // Check for extra @ at end (Azure format issue)
    config.password.includes('your-password') || 
    config.password === 'your-password';
  
  if (hasPlaceholders || !config.server) {
    console.log('❌ Configuration Error: Placeholder values detected!');
    console.log('');
    console.log('Current Configuration:');
    console.log(`  Server: ${config.server || 'NOT SET'}:${config.port}`);
    console.log(`  Database: ${config.database}`);
    console.log(`  User: ${config.user || 'NOT SET'}`);
    if (config.user && config.user.endsWith('@')) {
      console.log(`  ⚠️  WARNING: Username has extra @ at the end! Remove it.`);
    }
    if (!config.server || config.server.trim() === '') {
      console.log(`  ⚠️  ERROR: DB_SERVER is empty! You must set your Azure SQL Server name.`);
    }
    console.log(`  Password: ${config.password && config.password.includes('your') ? '***PLACEHOLDER***' : '***SET***'}`);
    console.log(`  Encrypt: ${config.options.encrypt}`);
    console.log('');
    console.log('============================================');
    if (isLocalServer) {
      console.log('⚠️  You need to configure your local SQL Server connection!');
    } else {
      console.log('⚠️  You need to update .env file with real SQL Server credentials!');
    }
    console.log('============================================');
    console.log('');
    console.log('📝 How to Fix:');
    console.log('');
    
    if (isLocalServer) {
      console.log('For Local SQL Server:');
      console.log('   1. Make sure SQL Server is running locally');
      console.log('   2. Update backend/.env file with correct credentials:');
      console.log('');
      console.log('      DB_SERVER=localhost');
      console.log('      DB_USER=sa');
      console.log('      DB_PASSWORD=YourActualPassword123!  (match your SQL Server password)');
      console.log('      DB_NAME=sakthi_project_db2');
      console.log('      DB_PORT=1433');
      console.log('      DB_ENCRYPT=false');
      console.log('');
      console.log('   3. If using Docker:');
      console.log('      docker start sql-server');
      console.log('      or create new: docker run -e "ACCEPT_EULA=Y" -e "SA_PASSWORD=YourPassword123!" -p 1433:1433 --name sql-server -d mcr.microsoft.com/mssql/server:2019-latest');
      console.log('');
      console.log('   4. After updating .env, run this test again:');
      console.log('      node test-db-connection.js');
    } else {
      console.log('🚀 EASIEST WAY - Use Interactive Setup Script:');
      console.log('   node setup-azure-env.js');
      console.log('   This will guide you through the setup step-by-step!');
      console.log('');
      console.log('OR manually edit .env file:');
      console.log('   1. Edit backend/.env file:');
      console.log('      cd backend');
      console.log('      nano .env');
      console.log('      or');
      console.log('      code .env');
      console.log('');
      console.log('   2. Replace placeholder values with your actual Azure SQL Database credentials:');
      console.log('');
      console.log('      Current (WRONG):');
      console.log('      DB_SERVER=your-server-name.database.windows.net');
      console.log('      DB_USER=your-username@your-server-name');
      console.log('      DB_PASSWORD=your-password');
      console.log('');
      console.log('      Should be (REAL VALUES):');
      console.log('      DB_SERVER=sakthi-sql-server-123.database.windows.net');
      console.log('      DB_USER=sakthiadmin@sakthi-sql-server-123');
      console.log('      DB_PASSWORD=YourActualPassword123!');
      console.log('');
      console.log('   3. If you don\'t have Azure SQL Database yet:');
      console.log('      - Quick guide: See AZURE_QUICK_START.md');
      console.log('      - Detailed guide: See AZURE_SQL_SETUP.md');
      console.log('      - Azure Portal: https://portal.azure.com');
      console.log('');
      console.log('   4. After updating .env, run this test again:');
      console.log('      node test-db-connection.js');
    }
    console.log('');
    process.exit(1);
  }
  
  console.log('Configuration:');
  console.log(`  Server: ${config.server}:${config.port}`);
  console.log(`  Database: ${config.database}`);
  console.log(`  User: ${config.user}`);
  console.log(`  Encrypt: ${config.options.encrypt}`);
  console.log('');

  // Connect to 'master' first - app database may not exist yet (SQL Server rejects connect to non-existent DB)
  const configMaster = { ...config, database: 'master' };

  try {
    console.log('Attempting to connect to master...');
    const pool = await sql.connect(configMaster);

    const result = await pool.request().query('SELECT 1 as test, DB_NAME() as database_name, @@VERSION as version');
    console.log('✅ Connected to server!');
    console.log('');
    console.log('Query Result:');
    console.log(`  Test: ${result.recordset[0].test}`);
    console.log(`  Database: ${result.recordset[0].database_name}`);
    console.log(`  SQL Server Version: ${result.recordset[0].version.split('\n')[0]}`);
    console.log('');

    // Check if app database exists, create if not
    const dbCheck = await pool.request().query(`
      SELECT name FROM sys.databases WHERE name = '${config.database.replace(/'/g, "''")}'
    `);

    if (dbCheck.recordset.length > 0) {
      console.log(`✅ Database '${config.database}' exists!`);
    } else {
      console.log(`   Creating database '${config.database}'...`);
      try {
        await pool.request().query(`CREATE DATABASE [${config.database}]`);
        console.log(`✅ Database '${config.database}' created successfully!`);
      } catch (createErr) {
        console.log(`❌ Failed to create database: ${createErr.message}`);
      }
    }

    await pool.close();
    console.log('');
    console.log('============================================');
    console.log('✅ All tests passed!');
    console.log('============================================');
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
      console.log('Troubleshooting:');
      console.log('');
      
      if (isLocalServer) {
        console.log('Local SQL Server Connection Issues:');
        console.log('');
        console.log('1. Check if SQL Server is running:');
        console.log('   - Windows: Check Services (services.msc)');
        console.log('   - Docker: docker ps | grep sql-server');
        console.log('   - If not running: docker start sql-server');
        console.log('');
        console.log('2. Verify SQL Server is listening on port 1433:');
        console.log('   - Windows: netstat -an | findstr 1433');
        console.log('   - Mac/Linux: lsof -i :1433');
        console.log('');
        console.log('3. Check your password matches:');
        console.log('   - Update DB_PASSWORD in .env to match your SQL Server password');
        console.log('   - Default Docker password: YourPassword123!');
        console.log('');
        console.log('4. For Docker setup:');
        console.log('   docker run -e "ACCEPT_EULA=Y" -e "SA_PASSWORD=YourPassword123!" \\');
        console.log('     -p 1433:1433 --name sql-server -d mcr.microsoft.com/mssql/server:2019-latest');
        console.log('');
      } else {
        console.log('Connection Options:');
        console.log('');
        console.log('1. Azure SQL Database (Cloud - Recommended for Apple Silicon):');
        console.log('   - Sign up: https://azure.microsoft.com/free/');
        console.log('   - Create SQL Database resource');
        console.log('   - Set environment variables:');
        console.log('     export DB_SERVER="your-server.database.windows.net"');
        console.log('     export DB_USER="your-username"');
        console.log('     export DB_PASSWORD="your-password"');
        console.log('     export DB_ENCRYPT="true"');
        console.log('');
        console.log('2. Remote SQL Server:');
        console.log('   - Update backend/db.js or set environment variables:');
        console.log('     export DB_SERVER="your-server-ip-or-hostname"');
        console.log('     export DB_USER="your-username"');
        console.log('     export DB_PASSWORD="your-password"');
        console.log('');
        console.log('3. Local Docker (NOT compatible with Apple Silicon/M1/M2/M3):');
        console.log('   - SQL Server Docker containers crash on ARM64 Macs');
        console.log('   - Use Azure SQL or remote SQL Server instead');
        console.log('');
      }
    } else if (err.code === 'ELOGIN' || err.message.includes('Login failed')) {
      console.log('Troubleshooting:');
      console.log('  1. Check username and password');
      console.log('  2. Verify SQL Server authentication is enabled');
      console.log('  3. Check if user has access to the database');
      console.log('');
    } else if (err.code === 'ETIMEOUT') {
      console.log('Troubleshooting:');
      console.log('  1. Check server address and port');
      console.log('  2. Verify firewall allows connections');
      console.log('  3. For Azure SQL: Check firewall rules in Azure Portal');
      console.log('');
    } else {
      console.log('Troubleshooting:');
      console.log('  Check the error message above for specific issues');
      console.log('');
    }
    
    process.exit(1);
  }
}

testConnection();
