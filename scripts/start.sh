#!/usr/bin/env bash
set -e

# Automatically resolve script directory and change to project root
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
cd "$PROJECT_ROOT"

echo "====================================================================="
echo " KAIROS -- KPI Intelligence-to-Action Engine (Problem Track 3)"
echo "====================================================================="
echo "Working Directory: $PROJECT_ROOT"
echo ""

echo "[1/3] Seeding SQLite / PostgreSQL database with 180 days of data..."
python3 db/seed.py || python db/seed.py

export OPENBLAS_NUM_THREADS=1
export MKL_NUM_THREADS=1
export OMP_NUM_THREADS=1

echo ""
echo "[2/3] Starting FastAPI Statistical and Deterministic Analytics Engine on port 8000..."
(python3 -m uvicorn apps.analytics.app.main:app --host 0.0.0.0 --port 8000 --reload || python -m uvicorn apps.analytics.app.main:app --host 0.0.0.0 --port 8000 --reload) &
BACKEND_PID=$!

echo ""
echo "[3/3] Starting Next.js Enterprise Web Dashboard on port 3000..."
cd "$PROJECT_ROOT/apps/web"
npm run dev &
FRONTEND_PID=$!

echo ""
echo "====================================================================="
echo " KAIROS is now running!"
echo " Web UI: http://localhost:3000"
echo " FastAPI Docs: http://localhost:8000/docs"
echo "====================================================================="

trap "kill $BACKEND_PID $FRONTEND_PID" EXIT
wait
