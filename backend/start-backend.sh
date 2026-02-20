#!/bin/bash
# Kill any process on port 9052, then start the backend

PORT=9052
PID=$(lsof -ti :$PORT 2>/dev/null)

if [ -n "$PID" ]; then
  echo "Stopping process on port $PORT (PID: $PID)..."
  kill -9 $PID 2>/dev/null || true
  sleep 1
fi

echo "Starting backend on port $PORT..."
node index.js
