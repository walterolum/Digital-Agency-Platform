@echo off
cd /d "%~dp0"
title Digital Agency Platform
echo Digital Agency Platform - Launcher
echo ===================================
echo.

if not exist .env copy .env.example .env

echo Step 1: Installing dependencies...
call npm install

echo.
echo Step 2: Running migrations...
call npm run db:migrate

echo.
echo Step 3: Seeding data...
call npm run db:seed

echo.
echo ===================================
echo Ready!
echo Frontend: http://localhost:5173
echo Backend:  http://localhost:4000
echo.
echo Demo:  demo@digitalagency.com / Admin@123
echo Admin: admin@digitalagency.com / Admin@123
echo.
echo ===================================

start http://localhost:5173
npm run dev

pause
