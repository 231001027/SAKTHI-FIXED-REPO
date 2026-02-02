#!/bin/bash

echo "============================================"
echo "Azure SQL Database Setup Helper"
echo "============================================"
echo ""
echo "This script will help you configure Azure SQL Database connection."
echo ""

# Check if .env file exists
ENV_FILE="backend/.env"
if [ -f "$ENV_FILE" ]; then
    echo "⚠️  .env file already exists in backend directory"
    read -p "Do you want to overwrite it? (y/N): " OVERWRITE
    if [[ ! $OVERWRITE =~ ^[Yy]$ ]]; then
        echo "Keeping existing .env file"
        exit 0
    fi
fi

echo "Please provide your Azure SQL Database connection details:"
echo ""

# Get server name
read -p "Azure SQL Server name (e.g., sakthi-sql-server.database.windows.net): " SERVER
if [ -z "$SERVER" ]; then
    echo "❌ Server name is required!"
    exit 1
fi

# Get username
read -p "Username (e.g., sakthiadmin@sakthi-sql-server): " USER
if [ -z "$USER" ]; then
    echo "❌ Username is required!"
    exit 1
fi

# Get password
read -sp "Password: " PASSWORD
echo ""
if [ -z "$PASSWORD" ]; then
    echo "❌ Password is required!"
    exit 1
fi

# Get database name
read -p "Database name (default: sakthi_project_db2): " DATABASE
DATABASE=${DATABASE:-sakthi_project_db2}

# Get port
read -p "Port (default: 1433): " PORT
PORT=${PORT:-1433}

echo ""
echo "============================================"
echo "Creating .env file..."
echo "============================================"
echo ""

# Create .env file
cat > "$ENV_FILE" << EOF
# Azure SQL Database Configuration
DB_SERVER=${SERVER}
DB_USER=${USER}
DB_PASSWORD=${PASSWORD}
DB_NAME=${DATABASE}
DB_PORT=${PORT}
DB_ENCRYPT=true
EOF

echo "✅ .env file created at: $ENV_FILE"
echo ""

# Also update db.js with a template
echo "============================================"
echo "Configuration Summary"
echo "============================================"
echo ""
echo "Server: ${SERVER}"
echo "Port: ${PORT}"
echo "Database: ${DATABASE}"
echo "User: ${USER}"
echo "Encrypt: true"
echo ""

echo "============================================"
echo "Testing Connection..."
echo "============================================"
echo ""

# Test connection
cd backend
node test-db-connection.js
TEST_RESULT=$?

echo ""
if [ $TEST_RESULT -eq 0 ]; then
    echo "============================================"
    echo "✅ SUCCESS! Azure SQL Database is connected!"
    echo "============================================"
    echo ""
    echo "You can now start your backend server:"
    echo "  cd backend"
    echo "  npm start"
    echo ""
else
    echo "============================================"
    echo "⚠️  Connection test failed"
    echo "============================================"
    echo ""
    echo "Common issues:"
    echo "  1. Check firewall rules in Azure Portal"
    echo "     - Go to SQL Server → Networking"
    echo "     - Add your IP address or allow all IPs (for testing)"
    echo ""
    echo "  2. Verify username format:"
    echo "     - Should be: username@server-name"
    echo "     - Example: sakthiadmin@sakthi-sql-server"
    echo ""
    echo "  3. Check password is correct"
    echo ""
    echo "  4. Verify server name:"
    echo "     - Should be: your-server.database.windows.net"
    echo ""
    echo "See AZURE_SQL_SETUP.md for detailed troubleshooting"
    echo ""
fi

cd ..
