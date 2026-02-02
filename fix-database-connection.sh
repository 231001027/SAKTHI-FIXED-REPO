#!/bin/bash

echo "============================================"
echo "Database Connection Fix Script"
echo "============================================"
echo ""

# Try to start Docker Desktop
echo "🚀 Attempting to start Docker Desktop..."
if command -v open > /dev/null 2>&1; then
    open -a Docker 2>/dev/null
    if [ $? -eq 0 ]; then
        echo "✅ Docker Desktop launch command sent"
    else
        echo "⚠️  Could not auto-start Docker Desktop - please start it manually"
    fi
else
    echo "⚠️  Cannot auto-start Docker Desktop - please start it manually"
fi

echo ""
echo "⏳ Waiting for Docker Desktop to start..."
echo "   Please wait until you see the Docker whale icon in your menu bar"
echo ""

# Wait for Docker to be ready (max 2 minutes)
TIMEOUT=120
ELAPSED=0
DOCKER_READY=false

while [ $ELAPSED -lt $TIMEOUT ]; do
    if docker info > /dev/null 2>&1; then
        echo "✅ Docker is now running!"
        DOCKER_READY=true
        break
    fi
    sleep 5
    ELAPSED=$((ELAPSED + 5))
    if [ $((ELAPSED % 15)) -eq 0 ]; then
        echo "   Still waiting... ($ELAPSED seconds elapsed)"
    fi
done

if [ "$DOCKER_READY" = false ]; then
    echo ""
    echo "❌ Docker Desktop did not start in time"
    echo ""
    echo "Please do the following:"
    echo "  1. Open Docker Desktop manually from Applications"
    echo "  2. Wait until it's fully started (whale icon in menu bar should be steady)"
    echo "  3. Run this script again: ./fix-database-connection.sh"
    echo ""
    exit 1
fi

# Apple Silicon (M1/M2/M3): use Azure SQL Edge (runs natively) instead of x86 SQL Server
if [ "$(uname -m)" = "arm64" ]; then
    echo "============================================"
    echo "Apple Silicon detected (M1/M2/M3)"
    echo "============================================"
    echo ""
    echo "Using Azure SQL Edge (runs natively on ARM - no Rosetta needed)."
    echo ""
    SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
    if [ -f "${SCRIPT_DIR}/fix-database-connection-apple-silicon.sh" ]; then
        chmod +x "${SCRIPT_DIR}/fix-database-connection-apple-silicon.sh"
        exec "${SCRIPT_DIR}/fix-database-connection-apple-silicon.sh"
    fi
fi

echo ""
echo "============================================"
echo "Setting up SQL Server Container"
echo "============================================"
echo ""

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
        
        if [ $? -eq 0 ]; then
            echo "✅ Container started"
            echo "⏳ Waiting for SQL Server to initialize (30 seconds)..."
            sleep 30
            
            # Verify container is still running
            if docker ps --format '{{.Names}}' | grep -q "^${CONTAINER_NAME}$"; then
                echo "✅ Container is running"
            else
                echo "❌ Container failed to stay running"
                echo "Checking logs..."
                docker logs ${CONTAINER_NAME} --tail 20
                echo ""
                echo "Removing problematic container..."
                docker rm ${CONTAINER_NAME} 2>/dev/null
                echo "Creating fresh container..."
            fi
        else
            echo "❌ Failed to start container"
            echo "Removing and recreating..."
            docker rm ${CONTAINER_NAME} 2>/dev/null
        fi
    fi
fi

# Create container if it doesn't exist or was removed
if ! docker ps -a --format '{{.Names}}' | grep -q "^${CONTAINER_NAME}$"; then
    echo "🆕 Creating new SQL Server container..."
    echo "   Container name: ${CONTAINER_NAME}"
    echo "   Image: ${IMAGE_NAME}"
    echo "   Port: 1433"
    echo ""
    
    # Remove any existing container with same name (shouldn't happen, but just in case)
    docker rm -f ${CONTAINER_NAME} 2>/dev/null
    
    # Create and start container
    docker run -e "ACCEPT_EULA=Y" \
               -e "SA_PASSWORD=${SA_PASSWORD}" \
               -p 1433:1433 \
               --name ${CONTAINER_NAME} \
               --platform linux/amd64 \
               -d ${IMAGE_NAME} > /dev/null 2>&1
    
    if [ $? -ne 0 ]; then
        echo "❌ Failed to create container"
        echo ""
        echo "Trying without platform flag..."
        docker run -e "ACCEPT_EULA=Y" \
                   -e "SA_PASSWORD=${SA_PASSWORD}" \
                   -p 1433:1433 \
                   --name ${CONTAINER_NAME} \
                   -d ${IMAGE_NAME} > /dev/null 2>&1
        
        if [ $? -ne 0 ]; then
            echo "❌ Failed to create container"
            exit 1
        fi
    fi
    
    echo "✅ Container created and started"
    echo "⏳ Waiting for SQL Server to initialize (45 seconds)..."
    sleep 45
    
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
echo "Verifying SQL Server is Ready"
echo "============================================"
echo ""

# Wait a bit more and test SQL Server connectivity
echo "⏳ Testing SQL Server connectivity..."
MAX_RETRIES=10
RETRY_COUNT=0
SQL_READY=false

while [ $RETRY_COUNT -lt $MAX_RETRIES ]; do
    # Test basic connection
    docker exec ${CONTAINER_NAME} /opt/mssql-tools/bin/sqlcmd \
        -S localhost -U sa -P "${SA_PASSWORD}" \
        -C \
        -Q "SELECT @@VERSION;" > /dev/null 2>&1
    
    if [ $? -eq 0 ]; then
        echo "✅ SQL Server is ready!"
        SQL_READY=true
        break
    fi
    
    RETRY_COUNT=$((RETRY_COUNT + 1))
    echo "   Retrying connection... ($RETRY_COUNT/$MAX_RETRIES)"
    sleep 5
done

if [ "$SQL_READY" = false ]; then
    echo "⚠️  SQL Server might not be fully ready, but continuing..."
fi

echo ""
echo "============================================"
echo "Creating Database: ${DB_NAME}"
echo "============================================"
echo ""

# Create database
echo "📝 Creating database..."
docker exec ${CONTAINER_NAME} /opt/mssql-tools/bin/sqlcmd \
    -S localhost -U sa -P "${SA_PASSWORD}" \
    -C \
    -Q "IF NOT EXISTS (SELECT * FROM sys.databases WHERE name = '${DB_NAME}') BEGIN CREATE DATABASE ${DB_NAME}; END;" 2>&1 | grep -v "^$"

if [ $? -eq 0 ]; then
    echo "✅ Database creation command executed"
else
    echo "⚠️  Database creation had issues, checking if it already exists..."
fi

# Verify database exists
echo ""
echo "🔍 Verifying database exists..."
DB_EXISTS=$(docker exec ${CONTAINER_NAME} /opt/mssql-tools/bin/sqlcmd \
    -S localhost -U sa -P "${SA_PASSWORD}" \
    -C \
    -h -1 \
    -Q "SELECT name FROM sys.databases WHERE name = '${DB_NAME}';" 2>&1 | grep -i "${DB_NAME}" | wc -l | tr -d ' ')

if [ "$DB_EXISTS" -gt 0 ]; then
    echo "✅ Database '${DB_NAME}' verified!"
else
    echo "⚠️  Database verification failed, but it might still work"
    echo "   Trying to create again..."
    docker exec ${CONTAINER_NAME} /opt/mssql-tools/bin/sqlcmd \
        -S localhost -U sa -P "${SA_PASSWORD}" \
        -C \
        -Q "CREATE DATABASE ${DB_NAME};" 2>&1 | grep -v "^$" || true
fi

echo ""
echo "============================================"
echo "Testing Connection from Node.js"
echo "============================================"
echo ""

# Test connection using the test script
if [ -f "backend/test-db-connection.js" ]; then
    echo "Running connection test..."
    cd backend
    node test-db-connection.js
    cd ..
else
    echo "⚠️  test-db-connection.js not found, skipping test"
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
echo "To start the backend server:"
echo "  cd backend"
echo "  npm start"
echo ""
echo "You should see:"
echo "  ✅ Connected to MS SQL Server!"
echo "     Database: ${DB_NAME} on localhost:1433"
echo ""
