#!/bin/bash

# Navigate to backend directory
cd "$(dirname "$0")/backend"

# Start the backend server
echo "Starting backend server..."
echo "Current directory: $(pwd)"
echo ""

npm start

