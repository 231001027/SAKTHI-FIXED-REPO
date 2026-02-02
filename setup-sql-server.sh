#!/bin/bash

echo "============================================"
echo "MS SQL Server Setup"
echo "============================================"
echo ""

# Check if SQL Server container exists
if docker ps -a | grep -q sql-server; then
    echo "✅ SQL Server container found"
    
    # Check if it's running
    if docker ps | grep -q sql-server; then
        echo "✅ SQL Server is already running!"
    else
        echo "Starting SQL Server container..."
        docker start sql-server
        echo "⏳ Waiting for SQL Server to start (15 seconds)..."
        sleep 15
        echo "✅ SQL Server started!"
    fi
else
    echo "Creating SQL Server container..."
    docker run -e "ACCEPT_EULA=Y" \
      -e "SA_PASSWORD=YourPassword123!" \
      -p 1433:1433 \
      --name sql-server \
      -d mcr.microsoft.com/mssql/server:2022-latest
    
    echo "⏳ Waiting for SQL Server to initialize (30 seconds)..."
    sleep 30
    echo "✅ SQL Server container created!"
fi

echo ""
echo "============================================"
echo "Creating Database"
echo "============================================"
echo ""

# Create database
echo "Creating database 'sakthi_project_db2'..."
docker exec -it sql-server /opt/mssql-tools/bin/sqlcmd \
  -S localhost -U sa -P "YourPassword123!" \
  -Q "IF NOT EXISTS (SELECT * FROM sys.databases WHERE name = 'sakthi_project_db2') CREATE DATABASE sakthi_project_db2;" 2>&1

if [ $? -eq 0 ]; then
    echo "✅ Database creation command executed"
else
    echo "⚠️  Database might already exist or there was an issue"
fi

echo ""
echo "Verifying database..."
docker exec -it sql-server /opt/mssql-tools/bin/sqlcmd \
  -S localhost -U sa -P "YourPassword123!" \
  -Q "SELECT name FROM sys.databases WHERE name = 'sakthi_project_db2';" 2>&1

echo ""
echo "============================================"
echo "SQL Server Status"
echo "============================================"
docker ps | grep sql-server

echo ""
echo "============================================"
echo "✅ Setup Complete!"
echo "============================================"
echo ""
echo "SQL Server is running on: localhost:1433"
echo "Database: sakthi_project_db2"
echo "Username: sa"
echo "Password: YourPassword123!"
echo ""
echo "Next step: Update backend/db.js with these credentials"
echo "Then run: cd backend && npm start"
echo ""

