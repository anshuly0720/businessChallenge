@echo off
title KAIROS Launcher

:: Navigate to the kairos root directory
cd /d "%~dp0\.."

echo =====================================================================
echo  KAIROS -- KPI Intelligence-to-Action Engine (Problem Track 3)
echo =====================================================================
echo Project Directory: %CD%
echo.

echo [1/3] Seeding SQLite / PostgreSQL database with 180 days of data...
python db\seed.py

set OPENBLAS_NUM_THREADS=1
set MKL_NUM_THREADS=1
set OMP_NUM_THREADS=1

echo.
echo [2/3] Starting FastAPI Statistical and Deterministic Analytics Engine on port 8000...
start "KAIROS Analytics Engine (Port 8000)" cmd /k "set OPENBLAS_NUM_THREADS=1 && python -m uvicorn apps.analytics.app.main:app --host 0.0.0.0 --port 8000 --reload"

echo.
echo [3/3] Starting Next.js Enterprise Web Dashboard on port 3000...
start "KAIROS Web Dashboard (Port 3000)" cmd /k "cd apps\web && npm.cmd run dev"

echo.
echo =====================================================================
echo  KAIROS is now running!
echo  Web UI:       http://localhost:3000
echo  FastAPI Docs: http://localhost:8000/docs
echo =====================================================================
