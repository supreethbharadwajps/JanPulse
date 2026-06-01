#!/bin/bash

# JanPulse Database Setup Script

echo "Setting up JanPulse database..."

# Check if PostgreSQL is installed
if ! command -v psql &> /dev/null
then
    echo "PostgreSQL is not installed. Please install PostgreSQL and try again."
    exit 1
fi

# Check if Redis is installed
if ! command -v redis-cli &> /dev/null
then
    echo "Redis is not installed. Please install Redis and try again."
    exit 1
fi

# Create database
echo "Creating database..."
psql -U postgres -c "CREATE DATABASE janpulse;" 2>/dev/null || echo "Database janpulse already exists or creation failed."

# Create user
echo "Creating database user..."
psql -U postgres -c "CREATE USER janpulse WITH PASSWORD 'janpulse_dev';" 2>/dev/null || echo "User janpulse already exists or creation failed."

# Grant privileges
echo "Granting privileges..."
psql -U postgres -c "GRANT ALL PRIVILEGES ON DATABASE janpulse TO janpulse;" 2>/dev/null || echo "Privileges already granted or failed."

echo "Database setup completed!"
echo "Please ensure PostgreSQL is running on port 5432 and Redis is running on port 6379."