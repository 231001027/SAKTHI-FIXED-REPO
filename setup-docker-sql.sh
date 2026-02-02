#!/bin/bash

echo "============================================"
echo "Docker SQL Server Setup Script"
echo "============================================"
echo ""

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker daemon is not running!"
    echo ""
    echo "Please start Docker Desktop first:"
    echo "  1. Open Docker Desktop application"
    echo "  2. Wait until it's fully started (whale icon in menu bar)"
    echo "  3. Run this script again"
    echo ""
    exit 1
fi

echo "✅ Docker is running"
echo ""

# Container name
CONTAINER_NAME="sql-server"
IMAGE_NAME="mcr.microsoft.com/mssql/server:2019-latest"
SA_PASSWORD="YourPassword123!"
DB_NAME="sakthi_project_db2"

# Check if container already exists
if docker ps -a --format '{{.Names}}' | grep -q "^${CONTAINER_NAME}$"; then
    echo "📦 Container '${CONTAINER_NAME}' already exists"
    
    # Check if container is running
    if docker ps --format '{{.Names}}' | grep -q "^${CONTAINER_NAME}$"; then
        echo "✅ Container is already running"
    else
        echo "🔄 Starting existing container..."
        docker start ${CONTAINER_NAME}
        
        # Wait for SQL Server to be ready
        echo "⏳ Waiting for SQL Server to initialize (30 seconds)..."
        sleep 30
        
        # Verify container is running
        if docker ps --format '{{.Names}}' | grep -q "^${CONTAINER_NAME}$"; then
            echo "✅ Container started successfully"
        else
            echo "❌ Failed to start container"
            echo "Checking logs..."
            docker logs ${CONTAINER_NAME} --tail 20
            exit 1
        fi
    fi
else
    echo "🆕 Creating new SQL Server container..."
    echo "   Container name: ${CONTAINER_NAME}"
    echo "   Port: 1433"
    echo "   Password: ${SA_PASSWORD}"
    echo ""
    
    # Create and start container
    docker run -e "ACCEPT_EULA=Y" \
               -e "SA_PASSWORD=${SA_PASSWORD}" \
               -p 1433:1433 \
               --name ${CONTAINER_NAME} \
               --platform linux/amd64 \
               -d ${IMAGE_NAME}
    
    if [ $? -ne 0 ]; then
        echo "❌ Failed to create container"
        exit 1
    fi
    
    echo "✅ Container created and started"
    echo "⏳ Waiting for SQL Server to initialize (30 seconds)..."
    sleep 30
    
    # Verify container is running
    if docker ps --format '{{.Names}}' | grep -q "^${CONTAINER_NAME}$"; then
        echo "✅ Container is running"
    else
        echo "❌ Container failed to start"
        echo "Checking logs..."
        docker logs ${CONTAINER_NAME} --tail 30
        exit 1
    fi
fi

echo ""
echo "============================================"
echo "Creating Database: ${DB_NAME}"
echo "============================================"
echo ""

# Wait a bit more to ensure SQL Server is fully ready
echo "⏳ Waiting for SQL Server to be fully ready..."
sleep 10

# Create database
echo "📝 Creating database..."
docker exec ${CONTAINER_NAME} /opt/mssql-tools/bin/sqlcmd \
    -S localhost -U sa -P "${SA_PASSWORD}" \
    -C \
    -Q "IF NOT EXISTS (SELECT * FROM sys.databases WHERE name = '${DB_NAME}') BEGIN CREATE DATABASE ${DB_NAME}; END;" 2>&1

if [ $? -eq 0 ]; then
    echo "✅ Database '${DB_NAME}' created successfully (or already exists)"
else
    echo "⚠️  Database creation had issues, but continuing..."
    echo "   (Database might already exist)"
fi

echo ""
echo "============================================"
echo "Verifying Database"
echo "============================================"
echo ""

# Verify database exists
docker exec ${CONTAINER_NAME} /opt/mssql-tools/bin/sqlcmd \
    -S localhost -U sa -P "${SA_PASSWORD}" \
    -C \
    -Q "SELECT name FROM sys.databases WHERE name = '${DB_NAME}';" 2>&1 | grep -q "${DB_NAME}"

if [ $? -eq 0 ]; then
    echo "✅ Database '${DB_NAME}' verified!"
else
    echo "⚠️  Could not verify database, but it might still work"
fi

echo ""
echo "============================================"
echo "Setup Complete!"
echo "============================================"
echo ""
echo "SQL Server Container: ${CONTAINER_NAME}"
echo "Database: ${DB_NAME}"
echo "Port: 1433"
echo "Username: sa"
echo "Password: ${SA_PASSWORD}"
echo ""
echo "Connection String:"
echo "  Server: localhost"
echo "  Port: 1433"
echo "  Database: ${DB_NAME}"
echo "  User: sa"
echo "  Password: ${SA_PASSWORD}"
echo ""
echo "To test the connection, run:"
echo "  cd backend"
echo "  node test-db-connection.js"
echo ""
