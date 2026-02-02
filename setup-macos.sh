#!/bin/bash

echo "============================================"
echo "macOS Setup Script for Sakthi Project"
echo "============================================"
echo ""

# Check if PostgreSQL is running
echo "Checking PostgreSQL..."
if brew services list | grep -q "postgresql@15.*started"; then
    echo "✅ PostgreSQL is running"
else
    echo "Starting PostgreSQL..."
    brew services start postgresql@15
    sleep 3
fi

# Get current user
CURRENT_USER=$(whoami)
echo "Current user: $CURRENT_USER"
echo ""

# Create database
echo "Creating database..."
/opt/homebrew/opt/postgresql@15/bin/psql postgres <<EOF
-- Create database if it doesn't exist
SELECT 'CREATE DATABASE sakthi_project_db2'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'sakthi_project_db2')\gexec

-- Create postgres user if it doesn't exist
DO \$\$
BEGIN
    IF NOT EXISTS (SELECT FROM pg_user WHERE usename = 'postgres') THEN
        CREATE USER postgres WITH PASSWORD 'root';
    END IF;
END
\$\$;

-- Grant privileges
GRANT ALL PRIVILEGES ON DATABASE sakthi_project_db2 TO postgres;
ALTER DATABASE sakthi_project_db2 OWNER TO postgres;
EOF

if [ $? -eq 0 ]; then
    echo "✅ Database setup complete!"
else
    echo "⚠️  Database might already exist or there was an issue"
    echo "You can manually create it with:"
    echo "  psql postgres -c \"CREATE DATABASE sakthi_project_db2;\""
fi

echo ""
echo "============================================"
echo "Setup Complete!"
echo "============================================"
echo ""
echo "Next steps:"
echo "1. Start backend: cd backend && npm start"
echo "2. Start frontend: cd frontend && npm start"
echo "Or use: ./start.sh"
echo ""

