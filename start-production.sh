#!/bin/bash

# Creator OS Production Startup Script
echo "🚀 Starting Creator OS in Production Mode"

# Set environment variables
export NODE_ENV=production
export REPLIT_DEPLOYMENT=true

# Build the application
echo "📦 Building application..."
npm run build

# Start the production server
echo "🌟 Starting production server..."
node dist/index.js