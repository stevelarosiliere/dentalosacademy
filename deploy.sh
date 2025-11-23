#!/bin/bash
# Enhanced deployment script for Social Wolf

# Print ASCII art banner
echo "
▒█▀▀▀█ █▀▀█ █▀▀ ░▀░ █▀▀█ █░░ 　 ▒█░░▒█ █▀▀█ █░░ █▀▀ 
░▀▀▀▄▄ █░░█ █░░ ▀█▀ █▄▄█ █░░ 　 ▒█▒█▒█ █░░█ █░░ █▀▀ 
▒█▄▄▄█ ▀▀▀▀ ▀▀▀ ▀▀▀ ▀░░▀ ▀▀▀ 　 ▒█▄▀▄█ ▀▀▀▀ ▀▀▀ ▀░░ 
                DEPLOYMENT SCRIPT
"

# Kill any existing node processes
echo "[1/5] Stopping any running processes..."
pkill -f "node" || true
sleep 2

# Clean up build artifacts
echo "[2/5] Cleaning previous build artifacts..."
rm -rf dist || true

# Check for port conflicts before starting
echo "[3/5] Checking for port conflicts..."
for port in 3000 5000 8080; do
  pid=$(lsof -t -i:$port 2>/dev/null)
  if [ ! -z "$pid" ]; then
    echo "Warning: Port $port is in use by process $pid, attempting to free it..."
    kill -9 $pid 2>/dev/null || true
  fi
done
sleep 1

# Build the application with production settings
echo "[4/5] Building the application for production..."
NODE_ENV=production npm run build

# Check if build succeeded
if [ ! -f "dist/index.js" ]; then
  echo "❌ Build failed! Please check for errors above."
  exit 1
fi

# Start the production server on port 3000 (the port specified in Replit config)
echo "[5/5] Starting the production server..."
echo "Server will be available at: https://$(hostname)-3000.$(hostname).replit.dev"
echo "---------------------------------------------"
PORT=3000 NODE_ENV=production node dist/index.js