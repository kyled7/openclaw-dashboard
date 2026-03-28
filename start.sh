#!/bin/bash

# OpenClaw Agent Dashboard Startup Script

echo "🚀 Starting OpenClaw Agent Dashboard..."

# Function to handle cleanup
cleanup() {
    echo "🛑 Shutting down servers..."
    kill $API_PID 2>/dev/null
    kill $WEB_PID 2>/dev/null
    exit 0
}

# Set trap for cleanup
trap cleanup SIGINT SIGTERM

# Change to project directory
cd "$(dirname "$0")"

echo "📦 Installing dependencies..."
pnpm install --frozen-lockfile

echo "🔨 Building packages..."
pnpm run build

echo "🌐 Starting API server on port 4100..."
cd packages/api
pnpm run start &
API_PID=$!

echo "⏳ Waiting for API server to start..."
sleep 3

echo "🖥️  Starting web server on port 4101..."
cd ../web
pnpm run dev &
WEB_PID=$!

echo "✅ Dashboard started successfully!"
echo ""
echo "🌐 API Server:  http://localhost:4100"
echo "🖥️  Web App:     http://localhost:4101"
echo ""
echo "Press Ctrl+C to stop both servers"

# Wait for background processes
wait