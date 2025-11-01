@echo off
echo Starting Food Delivery Platform Development Environment...
echo.

echo [1/4] Starting MySQL (if not running)...
echo Please ensure XAMPP/WAMP is running with MySQL service started
echo.

echo [2/4] Starting Backend Server...
start "Backend Server" cmd /k "cd backend && npm run dev"
timeout /t 3 /nobreak > nul

echo [3/4] Starting Frontend Server...
start "Frontend Server" cmd /k "npm run dev"
timeout /t 3 /nobreak > nul

echo [4/4] Opening Application...
timeout /t 5 /nobreak > nul
start http://localhost:5173

echo.
echo ✅ Development environment started!
echo 📱 Frontend: http://localhost:5173
echo 🔧 Backend API: http://localhost:3001/api
echo 🗄️ phpMyAdmin: http://localhost/phpmyadmin
echo.
echo Press any key to exit...
pause > nul
