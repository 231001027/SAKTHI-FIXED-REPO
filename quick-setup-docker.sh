#!/bin/bash

echo "============================================"
echo "Quick Docker SQL Server Setup"
echo "============================================"
echo ""

# Try to start Docker Desktop
echo "🚀 Attempting to start Docker Desktop..."
open -a Docker 2>/dev/null || echo "⚠️  Could not auto-start Docker Desktop"

echo ""
echo "⏳ Waiting for Docker Desktop to start (this may take 30-60 seconds)..."
echo "   Please wait until you see the Docker whale icon in your menu bar"
echo ""

# Wait for Docker to be ready (max 2 minutes)
TIMEOUT=120
ELAPSED=0
while [ $ELAPSED -lt $TIMEOUT ]; do
    if docker info > /dev/null 2>&1; then
        echo "✅ Docker is now running!"
        echo ""
        break
    fi
    sleep 5
    ELAPSED=$((ELAPSED + 5))
    echo "   Still waiting... ($ELAPSED seconds elapsed)"
done

if ! docker info > /dev/null 2>&1; then
    echo ""
    echo "❌ Docker Desktop did not start in time"
    echo ""
    echo "Please:"
    echo "  1. Open Docker Desktop manually"
    echo "  2. Wait until it's fully started (whale icon in menu bar)"
    echo "  3. Run: ./setup-docker-sql.sh"
    echo ""
    exit 1
fi

echo ""
echo "============================================"
echo "Running SQL Server Setup"
echo "============================================"
echo ""

# Run the main setup script
./setup-docker-sql.sh
