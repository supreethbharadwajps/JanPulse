#!/bin/bash
export DOCKER_HOST=unix:///run/docker.sock
sudo chmod 666 /run/docker.sock

# Get current postgres and redis IPs
POSTGRES_IP=$(docker inspect janpulse-postgres-1 --format '{{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}' 2>/dev/null)
REDIS_IP=$(docker inspect janpulse-redis-1 --format '{{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}' 2>/dev/null)

echo "Postgres IP: $POSTGRES_IP"
echo "Redis IP: $REDIS_IP"

if [ -z "$POSTGRES_IP" ] || [ -z "$REDIS_IP" ]; then
  echo "Containers not running, starting all..."
  sudo systemctl stop postgresql 2>/dev/null
  sudo systemctl stop redis 2>/dev/null
  docker-compose up -d
  sleep 5
  POSTGRES_IP=$(docker inspect janpulse-postgres-1 --format '{{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}')
  REDIS_IP=$(docker inspect janpulse-redis-1 --format '{{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}')
  echo "Postgres IP: $POSTGRES_IP"
  echo "Redis IP: $REDIS_IP"
fi

# Update .env
sed -i "s|DATABASE_URL=postgresql://janpulse:janpulse_dev@[^:]*:5432|DATABASE_URL=postgresql://janpulse:janpulse_dev@$POSTGRES_IP:5432|g" server/.env
sed -i "s|REDIS_URL=redis://[^:]*:6379|REDIS_URL=redis://$REDIS_IP:6379|g" server/.env
sed -i "s|REDIS_HOST=.*|REDIS_HOST=$REDIS_IP|g" server/.env
sed -i "s|DB_HOST=.*|DB_HOST=$POSTGRES_IP|g" server/.env
echo "Updated .env"

# Kill server shim
SERVER_PID=$(ps aux | grep containerd-shim | grep -v grep | tail -1 | awk '{print $2}')
if [ -n "$SERVER_PID" ]; then
  echo "Killing server shim PID: $SERVER_PID"
  sudo kill -9 $SERVER_PID
  sleep 2
fi

docker-compose up -d server
echo "Done! Frontend: http://localhost:5173"
