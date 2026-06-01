#!/bin/bash
echo "Starting JanPulse..."

# Stop native services that conflict
sudo systemctl stop postgresql
sudo systemctl stop redis

# Fix docker socket permissions
sudo chmod 666 /run/docker.sock

# Bring all containers up
DOCKER_HOST=unix:///run/docker.sock docker-compose up -d

# Wait for containers to be ready
echo "Waiting for containers..."
sleep 8

# Update IPs in .env
POSTGRES_IP=$(DOCKER_HOST=unix:///run/docker.sock docker inspect janpulse-postgres-1 --format '{{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}')
REDIS_IP=$(DOCKER_HOST=unix:///run/docker.sock docker inspect janpulse-redis-1 --format '{{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}')

echo "Postgres IP: $POSTGRES_IP"
echo "Redis IP: $REDIS_IP"

sed -i "s|DATABASE_URL=postgresql://janpulse:janpulse_dev@[^:]*:5432|DATABASE_URL=postgresql://janpulse:janpulse_dev@$POSTGRES_IP:5432|g" server/.env
sed -i "s|REDIS_URL=redis://[^:]*:6379|REDIS_URL=redis://$REDIS_IP:6379|g" server/.env
sed -i "s|REDIS_HOST=.*|REDIS_HOST=$REDIS_IP|g" server/.env
sed -i "s|DB_HOST=.*|DB_HOST=$POSTGRES_IP|g" server/.env

# Restart server with new IPs
SERVER_PID=$(ps aux | grep containerd-shim | grep -v grep | tail -1 | awk '{print $2}')
sudo kill -9 $SERVER_PID 2>/dev/null
sleep 2
DOCKER_HOST=unix:///run/docker.sock docker-compose up -d server

echo "JanPulse is ready!"
echo "Frontend: http://localhost:5173"
echo "Backend:  http://localhost:3001"
