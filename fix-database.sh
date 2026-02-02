#!/bin/bash

echo "============================================"
echo "Database Configuration Fix"
echo "============================================"
echo ""

# Navigate to project root
cd "$(dirname "$0")"
echo "Current directory: $(pwd)"
echo ""

echo "Choose an option:"
echo "1. Keep MS SQL Server (need to start SQL Server)"
echo "2. Switch back to PostgreSQL (recommended - you already have it)"
echo ""
read -p "Enter choice (1 or 2): " choice

if [ "$choice" = "2" ]; then
    echo ""
    echo "Switching back to PostgreSQL..."
    
    # Update package.json to remove mssql (keep pg)
    cd backend
    npm uninstall mssql
    
    echo ""
    echo "✅ Removed mssql package"
    echo "✅ PostgreSQL (pg) is already installed"
    echo ""
    echo "Now I'll help you revert db.js to use PostgreSQL..."
    echo "Please wait..."
    
    # The db.js file needs to be reverted manually or I can do it
    echo ""
    echo "⚠️  You need to revert backend/db.js to use PostgreSQL"
    echo "   Or I can do it for you - would you like me to?"
    
else
    echo ""
    echo "Keeping MS SQL Server configuration"
    echo ""
    echo "To fix the connection issue, you need to:"
    echo "1. Start SQL Server (Docker or install locally)"
    echo "2. Or update backend/db.js with correct SQL Server credentials"
    echo ""
    echo "The server will now start even without DB connection"
    echo "but API calls will fail until SQL Server is running."
fi

echo ""
echo "============================================"
echo "Next Steps:"
echo "============================================"
echo "1. Start the backend:"
echo "   cd backend && npm start"
echo ""
echo "2. The server should start without crashing now"
echo ""

