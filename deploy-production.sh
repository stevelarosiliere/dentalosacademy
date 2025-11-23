#!/bin/bash
# Script for more robust deployment to production

echo "===== DEPLOYMENT SCRIPT STARTING ====="
echo "Step 1: Stopping any running Node processes..."
pkill -f "node" || true
sleep 2

echo "Step 2: Installing dependencies (if needed)..."
# Only install production dependencies
npm ci --only=production || npm install --only=production

echo "Step 3: Building the application..."
NODE_ENV=production npm run build

echo "Step 4: Clean up any leftover port processes..."
# Find and kill any process using ports 3000, 5000, or 8080
for port in 3000 5000 8080; do
  pid=$(lsof -t -i:$port)
  if [ ! -z "$pid" ]; then
    echo "Killing process $pid using port $port"
    kill -9 $pid
  fi
done
sleep 2

echo "Step 5: Starting the server in production mode..."
# Use PORT 3000 for production deployment as specified in Replit config
PORT=3000 NODE_ENV=production node dist/index.js

echo "===== DEPLOYMENT COMPLETE ====="