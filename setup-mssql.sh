#!/bin/bash

echo "============================================"
echo "MS SQL Server Setup Script"
echo "============================================"
echo ""

# Detect OS
if [[ "$OSTYPE" == "darwin"* ]]; then
    echo "Detected: macOS"
    echo ""
    echo "Option 1: Using Docker (Recommended for macOS)"
    echo "Run this command:"
    echo "  docker run -e 'ACCEPT_EULA=Y' -e 'SA_PASSWORD=YourPassword123!' -p 1433:1433 --name sql-server -d mcr.microsoft.com/mssql/server:2022-latest"
    echo ""
    echo "Option 2: Install via Homebrew"
    echo "  brew tap microsoft/mssql-release https://github.com/Microsoft/homebrew-mssql-release"
    echo "  brew update"
    echo "  HOMEBREW_NO_ENV_FILTERING=1 ACCEPT_EULA=Y brew install --no-sandbox msodbcsql18 mssql-tools18"
    echo ""
    
elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
    echo "Detected: Linux"
    echo ""
    echo "Installing MS SQL Server..."
    
    # Ubuntu/Debian
    if command -v apt-get &> /dev/null; then
        echo "Installing for Ubuntu/Debian..."
        curl -fsSL https://packages.microsoft.com/keys/microsoft.asc | sudo gpg --dearmor -o /usr/share/keyrings/microsoft-prod.gpg
        curl -fsSL https://packages.microsoft.com/config/ubuntu/$(lsb_release -rs)/mssql-server-2022.list | sudo tee /etc/apt/sources.list.d/mssql-server.list
        sudo apt-get update
        sudo apt-get install -y mssql-server
        
        echo ""
        echo "Configure SQL Server (set SA password):"
        echo "  sudo /opt/mssql/bin/mssql-conf setup"
        echo ""
        echo "Start SQL Server:"
        echo "  sudo systemctl start mssql-server"
        echo "  sudo systemctl enable mssql-server"
        echo "  sudo systemctl status mssql-server"
    fi
    
    # RHEL/CentOS/Fedora
    if command -v yum &> /dev/null || command -v dnf &> /dev/null; then
        echo "Installing for RHEL/CentOS/Fedora..."
        sudo curl -o /etc/yum.repos.d/mssql-server.repo https://packages.microsoft.com/config/rhel/8/mssql-server-2022.repo
        sudo yum install -y mssql-server
        
        echo ""
        echo "Configure SQL Server:"
        echo "  sudo /opt/mssql/bin/mssql-conf setup"
        echo ""
        echo "Start SQL Server:"
        echo "  sudo systemctl start mssql-server"
        echo "  sudo systemctl enable mssql-server"
    fi
    
elif [[ "$OSTYPE" == "msys" ]] || [[ "$OSTYPE" == "win32" ]]; then
    echo "Detected: Windows"
    echo ""
    echo "Download SQL Server from:"
    echo "  https://www.microsoft.com/en-us/sql-server/sql-server-downloads"
    echo ""
    echo "Or use Chocolatey:"
    echo "  choco install sql-server-express"
    echo ""
fi

echo ""
echo "============================================"
echo "After Installation, Create Database:"
echo "============================================"
echo ""
echo "1. Connect to SQL Server:"
echo "   sqlcmd -S localhost -U sa -P YourPassword123!"
echo ""
echo "2. Create database:"
echo "   CREATE DATABASE sakthi_project_db2;"
echo "   GO"
echo ""
echo "3. Verify database:"
echo "   SELECT name FROM sys.databases WHERE name = 'sakthi_project_db2';"
echo "   GO"
echo ""
echo "4. Exit:"
echo "   EXIT"
echo ""

