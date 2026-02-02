#!/bin/bash

echo "============================================"
echo "Checking Database Status"
echo "============================================"
echo ""

# Check if PostgreSQL is running
echo "1. Checking if PostgreSQL is running..."
if brew services list | grep -q "postgresql@15.*started"; then
    echo "   ✅ PostgreSQL service is running"
else
    echo "   ❌ PostgreSQL service is NOT running"
    echo "   Start it with: brew services start postgresql@15"
    exit 1
fi

echo ""

# Check if database exists
echo "2. Checking if database 'sakthi_project_db2' exists..."
DB_EXISTS=$(/opt/homebrew/opt/postgresql@15/bin/psql -U $(whoami) -d postgres -tAc "SELECT 1 FROM pg_database WHERE datname='sakthi_project_db2';" 2>/dev/null)

if [ "$DB_EXISTS" = "1" ]; then
    echo "   ✅ Database 'sakthi_project_db2' EXISTS"
    
    # Get database info
    echo ""
    echo "3. Database Information:"
    /opt/homebrew/opt/postgresql@15/bin/psql -U $(whoami) -d postgres -c "\l sakthi_project_db2" 2>/dev/null
    
    # Check tables
    echo ""
    echo "4. Checking tables in database..."
    TABLE_COUNT=$(/opt/homebrew/opt/postgresql@15/bin/psql -U $(whoami) -d sakthi_project_db2 -tAc "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = 'public';" 2>/dev/null)
    
    if [ -n "$TABLE_COUNT" ]; then
        echo "   ✅ Database has $TABLE_COUNT table(s)"
        echo ""
        echo "   Tables list:"
        /opt/homebrew/opt/postgresql@15/bin/psql -U $(whoami) -d sakthi_project_db2 -c "\dt" 2>/dev/null | head -20
    else
        echo "   ⚠️  Database exists but might be empty or inaccessible"
    fi
    
else
    echo "   ❌ Database 'sakthi_project_db2' does NOT exist"
    echo ""
    echo "   To create it, run:"
    echo "   psql postgres -c \"CREATE DATABASE sakthi_project_db2;\""
    echo ""
    echo "   Or use the setup script:"
    echo "   ./setup-macos.sh"
fi

echo ""
echo "============================================"
echo "Check Complete"
echo "============================================"

