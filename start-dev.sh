#!/bin/bash

echo "Starting Food Delivery Platform Development Environment..."
echo

echo "[1/4] Starting MySQL (if not running)..."
echo "Please ensure MySQL service is running"
echo

echo "[2/4] Starting Backend Server..."
cd backend && npm run dev &
BACKEND_PID=$!

echo "[3/4] Waiting for backend to start..."
sleep 5

echo "[4/4] Starting Frontend Server..."
cd .. && npm run dev &
FRONTEND_PID=$!

echo
echo "✅ Development environment started!"
echo "📱 Frontend: http://localhost:5173"
echo "🔧 Backend API: http://localhost:3001/api"
echo "🗄️ phpMyAdmin: http://localhost/phpmyadmin"
echo
echo "Press Ctrl+C to stop all services..."

# Function to cleanup processes on exit
cleanup() {
    echo "Stopping services..."
    kill $BACKEND_PID 2>/dev/null
    kill $FRONTEND_PID 2>/dev/null
    exit
}

# Trap Ctrl+C
trap cleanup SIGINT

# Wait for processes
wait
