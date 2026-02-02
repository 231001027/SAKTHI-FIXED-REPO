#!/bin/bash

echo "============================================"
echo "Updating Database Configuration"
echo "============================================"
echo ""

# Get SQL Server details
read -p "Enter SQL Server host (default: localhost): " SERVER
SERVER=${SERVER:-localhost}

read -p "Enter SQL Server port (default: 1433): " PORT
PORT=${PORT:-1433}

read -p "Enter database name (default: sakthi_project_db2): " DATABASE
DATABASE=${DATABASE:-sakthi_project_db2}

read -p "Enter username (default: sa): " USERNAME
USERNAME=${USERNAME:-sa}

read -sp "Enter password: " PASSWORD
echo ""

read -p "Use encryption? (y/n, default: n): " USE_ENCRYPT
USE_ENCRYPT=${USE_ENCRYPT:-n}

if [ "$USE_ENCRYPT" = "y" ] || [ "$USE_ENCRYPT" = "Y" ]; then
    ENCRYPT="true"
    TRUST_CERT="false"
else
    ENCRYPT="false"
    TRUST_CERT="true"
fi

# Create backup
cp backend/db.js backend/db.js.backup
echo "✅ Backup created: backend/db.js.backup"

# Update the configuration
cat > /tmp/db_config_update.js << EOF
const fs = require('fs');
const filePath = 'backend/db.js';
let content = fs.readFileSync(filePath, 'utf8');

// Update main config
content = content.replace(
  /user: ".*?",/,
  \`user: "\${USERNAME}",\`
);
content = content.replace(
  /password: ".*?",/,
  \`password: "\${PASSWORD}",\`
);
content = content.replace(
  /server: ".*?",/,
  \`server: "\${SERVER}",\`
);
content = content.replace(
  /database: ".*?",/,
  \`database: "\${DATABASE}",\`
);
content = content.replace(
  /port: \d+,/,
  \`port: \${PORT},\`
);
content = content.replace(
  /encrypt: (true|false),/,
  \`encrypt: \${ENCRYPT},\`
);
content = content.replace(
  /trustServerCertificate: (true|false),/,
  \`trustServerCertificate: \${TRUST_CERT},\`
);

fs.writeFileSync(filePath, content);
console.log('Configuration updated!');
EOF

# Use sed for simpler updates
sed -i '' "s/user: \".*\",/user: \"${USERNAME}\",/" backend/db.js
sed -i '' "s/password: \".*\",/password: \"${PASSWORD}\",/" backend/db.js
sed -i '' "s/server: \".*\",/server: \"${SERVER}\",/" backend/db.js
sed -i '' "s/database: \".*\",/database: \"${DATABASE}\",/" backend/db.js
sed -i '' "s/port: [0-9]*,/port: ${PORT},/" backend/db.js
sed -i '' "s/encrypt: \(true\|false\),/encrypt: ${ENCRYPT},/" backend/db.js
sed -i '' "s/trustServerCertificate: \(true\|false\),/trustServerCertificate: ${TRUST_CERT},/" backend/db.js

echo ""
echo "✅ Database configuration updated!"
echo ""
echo "Updated values:"
echo "  Server: ${SERVER}"
echo "  Port: ${PORT}"
echo "  Database: ${DATABASE}"
echo "  Username: ${USERNAME}"
echo "  Encrypt: ${ENCRYPT}"
echo ""
echo "Next: cd backend && npm start"

