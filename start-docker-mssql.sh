#!/bin/bash

echo "============================================"
echo "Starting Docker and MS SQL Server"
echo "============================================"
echo ""

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker is not running!"
    echo ""
    echo "Starting Docker Desktop..."
    open -a Docker
    
    echo "⏳ Waiting for Docker to start (this may take 30-60 seconds)..."
    
    # Wait for Docker to be ready
    max_attempts=30
    attempt=0
    while [ $attempt -lt $max_attempts ]; do
        if docker info > /dev/null 2>&1; then
            echo "✅ Docker is now running!"
            break
        fi
        attempt=$((attempt + 1))
        echo "   Attempt $attempt/$max_attempts..."
        sleep 2
    done
    
    if [ $attempt -eq $max_attempts ]; then
        echo "❌ Docker failed to start. Please start Docker Desktop manually."
        exit 1
    fi
else
    echo "✅ Docker is already running!"
fi

echo ""

# Check if SQL Server container exists
if docker ps -a | grep -q sql-server; then
    echo "SQL Server container found."
    
    # Check if it's running
    if docker ps | grep -q sql-server; then
        echo "✅ SQL Server container is already running!"
    else
        echo "Starting existing SQL Server container..."
        docker start sql-server
        sleep 5
        echo "✅ SQL Server container started!"
    fi
else
    echo "Creating new SQL Server container..."
    # Use SQL Server 2019 for better macOS compatibility (especially Apple Silicon)
    docker run -e "ACCEPT_EULA=Y" \
      -e "SA_PASSWORD=YourPassword123!" \
      -p 1433:1433 \
      --name sql-server \
      --platform linux/amd64 \
      -d mcr.microsoft.com/mssql/server:2019-latest
    
    echo "⏳ Waiting for SQL Server to initialize (40 seconds)..."
    sleep 40
    # Verify container is actually running
    if docker ps | grep -q sql-server; then
        echo "✅ SQL Server container created and started!"
    else
        echo "❌ Container started but may have crashed. Check logs: docker logs sql-server"
    fi
fi

echo ""
echo "============================================"
echo "SQL Server Status:"
echo "============================================"
docker ps | grep sql-server

echo ""
echo "============================================"
echo "Next Steps:"
echo "============================================"
echo "1. Create database:"
echo "   docker exec -it sql-server /opt/mssql-tools/bin/sqlcmd \\"
echo "     -S localhost -U sa -P 'YourPassword123!' \\"
echo "     -Q 'CREATE DATABASE sakthi_project_db2;'"
echo ""
echo "2. Verify database:"
echo "   docker exec -it sql-server /opt/mssql-tools/bin/sqlcmd \\"
echo "     -S localhost -U sa -P 'YourPassword123!' \\"
echo "     -Q 'SELECT name FROM sys.databases WHERE name = \"sakthi_project_db2\";'"
echo ""
echo "3. Start your backend:"
echo "   cd backend && npm start"
echo ""

