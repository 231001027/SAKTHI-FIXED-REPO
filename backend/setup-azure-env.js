#!/usr/bin/env node

/**
 * Interactive Azure SQL Database .env Setup Script
 * This script helps you configure the .env file with Azure SQL Database credentials
 */

const fs = require('fs');
const path = require('path');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(prompt) {
  return new Promise((resolve) => {
    rl.question(prompt, resolve);
  });
}

function questionHidden(prompt) {
  return new Promise((resolve) => {
    process.stdout.write(prompt);
    process.stdin.setRawMode(true);
    process.stdin.resume();
    process.stdin.setEncoding('utf8');
    
    let password = '';
    process.stdin.on('data', function(char) {
      char = char + '';
      switch(char) {
        case '\n':
        case '\r':
        case '\u0004':
          process.stdin.setRawMode(false);
          process.stdin.pause();
          process.stdout.write('\n');
          resolve(password);
          break;
        case '\u0003':
          process.exit();
          break;
        case '\u007f': // backspace
          if (password.length > 0) {
            password = password.slice(0, -1);
            process.stdout.write('\b \b');
          }
          break;
        default:
          password += char;
          process.stdout.write('*');
          break;
      }
    });
  });
}

async function main() {
  console.log('============================================');
  console.log('Azure SQL Database .env Setup Wizard');
  console.log('============================================');
  console.log('');
  
  const envPath = path.join(__dirname, '.env');
  
  // Check if .env exists
  let existingContent = '';
  if (fs.existsSync(envPath)) {
    existingContent = fs.readFileSync(envPath, 'utf8');
  }
  
  console.log('This wizard will help you configure your .env file for Azure SQL Database.');
  console.log('');
  
  // Check if user has Azure SQL Database
  const hasAzure = await question('Do you already have an Azure SQL Database? (yes/no): ');
  
  if (hasAzure.toLowerCase() !== 'yes' && hasAzure.toLowerCase() !== 'y') {
    console.log('');
    console.log('============================================');
    console.log('📝 You need to create Azure SQL Database first');
    console.log('============================================');
    console.log('');
    console.log('Option 1: Quick Setup (Recommended)');
    console.log('  1. Go to: https://portal.azure.com');
    console.log('  2. Click "Create a resource"');
    console.log('  3. Search "SQL Database" → Click "Create"');
    console.log('  4. Fill in the details (see AZURE_QUICK_START.md)');
    console.log('  5. Wait 2-5 minutes for deployment');
    console.log('  6. Get connection details from Azure Portal');
    console.log('  7. Run this script again: node setup-azure-env.js');
    console.log('');
    console.log('Option 2: Use Detailed Guide');
    console.log('  See: AZURE_SQL_SETUP.md for step-by-step instructions');
    console.log('');
    console.log('Option 3: Use Remote SQL Server');
    console.log('  If you have access to a remote SQL Server, you can use that instead');
    console.log('');
    
    const createNow = await question('Would you like to continue anyway with placeholder values? (no/yes): ');
    if (createNow.toLowerCase() !== 'yes' && createNow.toLowerCase() !== 'y') {
      console.log('');
      console.log('Please create Azure SQL Database first, then run this script again.');
      rl.close();
      return;
    }
  }
  
  console.log('');
  console.log('Please provide your Azure SQL Database connection details:');
  console.log('');
  
  // Get Azure SQL Server name
  let server = await question('Azure SQL Server name (e.g., sakthi-sql-server-123.database.windows.net): ');
  server = server.trim();
  
  if (!server || server.includes('your-server') || server.includes('example')) {
    console.log('⚠️  Warning: Server name looks like a placeholder. Continuing anyway...');
  }
  
  // Get username
  let user = await question('Username (format: username@server-name, e.g., sakthiadmin@sakthi-sql-server-123): ');
  user = user.trim();
  
  if (!user || user.includes('your-username') || user.includes('example')) {
    console.log('⚠️  Warning: Username looks like a placeholder. Continuing anyway...');
  }
  
  // Check username format
  if (!user.includes('@')) {
    console.log('');
    console.log('⚠️  WARNING: Username should include @server-name for Azure SQL');
    console.log('   Example: sakthiadmin@sakthi-sql-server-123');
    const fix = await question('Do you want to fix this? (yes/no): ');
    if (fix.toLowerCase() === 'yes' || fix.toLowerCase() === 'y') {
      const serverPart = server.split('.')[0]; // Extract server name part
      user = await question(`Enter username (will add @${serverPart} automatically): `);
      user = user.trim() + '@' + serverPart;
      console.log(`✅ Username updated to: ${user}`);
    }
  }
  
  // Get password
  let password = await question('Password: ');
  password = password.trim();
  
  if (!password || password.includes('your-password') || password === 'your-password') {
    console.log('⚠️  Warning: Password looks like a placeholder. Please use your actual Azure SQL password.');
  }
  
  // Get database name
  let database = await question('Database name (default: sakthi_project_db2): ');
  database = database.trim() || 'sakthi_project_db2';
  
  // Get port
  let port = await question('Port (default: 1433): ');
  port = port.trim() || '1433';
  
  // Encrypt
  let encrypt = await question('Encrypt connection? (yes/no, default: yes for Azure SQL): ');
  encrypt = (encrypt.toLowerCase() !== 'no' && encrypt.toLowerCase() !== 'n') ? 'true' : 'false';
  
  console.log('');
  console.log('============================================');
  console.log('Configuration Summary:');
  console.log('============================================');
  console.log(`  Server: ${server}`);
  console.log(`  Port: ${port}`);
  console.log(`  Database: ${database}`);
  console.log(`  User: ${user}`);
  console.log(`  Password: ${password ? '***' + password.length + ' chars***' : 'NOT SET'}`);
  console.log(`  Encrypt: ${encrypt}`);
  console.log('');
  
  const confirm = await question('Save this configuration to .env file? (yes/no): ');
  
  if (confirm.toLowerCase() !== 'yes' && confirm.toLowerCase() !== 'y') {
    console.log('');
    console.log('Configuration not saved. Run the script again to retry.');
    rl.close();
    return;
  }
  
  // Create .env content
  const envContent = `# Azure SQL Database Configuration
# Auto-generated by setup-azure-env.js

# Azure SQL Server Address
DB_SERVER=${server}

# Azure SQL Database Username
DB_USER=${user}

# Azure SQL Database Password
DB_PASSWORD=${password}

# Database Name
DB_NAME=${database}

# Port
DB_PORT=${port}

# Encrypt Connection (required for Azure SQL)
DB_ENCRYPT=${encrypt}
`;
  
  // Backup existing .env if it exists
  if (fs.existsSync(envPath) && existingContent) {
    const backupPath = envPath + '.backup.' + Date.now();
    fs.writeFileSync(backupPath, existingContent);
    console.log(`✅ Backed up existing .env to: ${path.basename(backupPath)}`);
  }
  
  // Write new .env file
  fs.writeFileSync(envPath, envContent);
  console.log('✅ .env file created successfully!');
  console.log('');
  
  console.log('============================================');
  console.log('Next Steps:');
  console.log('============================================');
  console.log('');
  console.log('1. Make sure firewall allows your IP in Azure Portal:');
  console.log('   - Go to Azure Portal → SQL Server → Networking');
  console.log('   - Add your client IPv4 address');
  console.log('   - Click Save');
  console.log('');
  console.log('2. Test the connection:');
  console.log('   cd backend');
  console.log('   node test-db-connection.js');
  console.log('');
  console.log('3. If connection succeeds, start your server:');
  console.log('   npm start');
  console.log('');
  
  rl.close();
}

main().catch((err) => {
  console.error('Error:', err.message);
  rl.close();
  process.exit(1);
});
