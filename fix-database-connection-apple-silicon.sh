#!/bin/bash
# Use Azure SQL Edge on Apple Silicon (M1/M2/M3) - runs natively, no Rosetta needed.
# Same port 1433, same sa/YourPassword123! - backend .env works unchanged.

set -e

echo "============================================"
echo "Database Setup for Apple Silicon (M1/M2/M3)"
echo "Using Azure SQL Edge (runs natively on ARM)"
echo "============================================"
echo ""

CONTAINER_NAME="sql-server"
IMAGE_NAME="mcr.microsoft.com/azure-sql-edge:latest"
# Password must have upper, lower, digit, AND special char (SQL Server requirement). No ! or # in script.
DB_NAME="sakthi_project_db2"

# Docker available?
if ! command -v docker > /dev/null 2>&1; then
    echo "❌ Docker not found. Install Docker Desktop and run this script again."
    exit 1
fi

if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker is not running. Start Docker Desktop and run this script again."
    exit 1
fi

echo "✅ Docker is running"
echo ""

# Remove existing container if present (any image)
if docker ps -a --format '{{.Names}}' | grep -q "^${CONTAINER_NAME}$"; then
    echo "📦 Removing existing container '${CONTAINER_NAME}'..."
    docker rm -f ${CONTAINER_NAME} 2>/dev/null || true
fi

echo "🆕 Creating Azure SQL Edge container (native ARM64)..."
echo "   Container name: ${CONTAINER_NAME}"
echo "   Image: ${IMAGE_NAME}"
echo "   Port: 1433"
echo ""

# Pass password literally: upper+lower+digit+special char (required by SQL Server)
docker run -e "ACCEPT_EULA=Y" \
           -e 'MSSQL_SA_PASSWORD=SakthiPass123@' \
           -p 1433:1433 \
           --name ${CONTAINER_NAME} \
           -d ${IMAGE_NAME}

echo "✅ Container created and started"
echo "⏳ Waiting for SQL Server to initialize (45 seconds)..."
sleep 45

# Verify container is still running
if ! docker ps --format '{{.Names}}' | grep -q "^${CONTAINER_NAME}$"; then
    echo "❌ Container exited. Logs:"
    docker logs ${CONTAINER_NAME} --tail 25
    exit 1
fi

echo "✅ Container is running"
echo ""

# Create database via Node (works with both SQL Server and Azure SQL Edge)
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
if [ -f "${SCRIPT_DIR}/backend/test-db-connection.js" ]; then
    echo "📝 Creating database and testing connection..."
    (cd "${SCRIPT_DIR}/backend" && node test-db-connection.js) || true
else
    echo "⚠️  backend/test-db-connection.js not found. Create database manually or run backend and it may create on first connect."
fi

echo ""
echo "============================================"
echo "Setup Complete (Apple Silicon)"
echo "============================================"
echo ""
echo "Container: ${CONTAINER_NAME} (Azure SQL Edge)"
echo "Database: ${DB_NAME}"
echo "Port: 1433"
echo "Username: sa"
echo "Password: SakthiPass123@"
echo ""
echo "Start backend:  cd backend && npm start"
echo ""
