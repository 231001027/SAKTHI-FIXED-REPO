#!/bin/bash

echo "============================================"
echo "Sakthi Training Management System"
echo "Starting Backend and Frontend Servers"
echo "============================================"
echo ""

# Get the directory where the script is located
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"

# Start Backend Server in background
echo "Starting Backend Server..."
cd "$SCRIPT_DIR/backend"
node index.js &
BACKEND_PID=$!

# Wait for backend to initialize
echo "Waiting for backend to initialize..."
sleep 5

# Start Frontend Server
echo "Starting Frontend Server..."
cd "$SCRIPT_DIR/frontend"
PORT=9051 HOST=0.0.0.0 npm start &
FRONTEND_PID=$!

echo ""
echo "============================================"
echo "Application URLs:"
echo "Backend API: http://localhost:9052"
echo "Frontend App: http://localhost:9051"
echo ""
echo "Network access:"
echo "Backend: http://0.0.0.0:9052"
echo "Frontend: http://0.0.0.0:9051"
echo "============================================"
echo ""
echo "Both servers are running in the background."
echo "Backend PID: $BACKEND_PID"
echo "Frontend PID: $FRONTEND_PID"
echo ""
echo "To stop the servers, run:"
echo "  kill $BACKEND_PID $FRONTEND_PID"
echo ""
echo "Or press Ctrl+C to stop this script (servers will continue running)"
echo ""

# Wait for user interrupt
wait

