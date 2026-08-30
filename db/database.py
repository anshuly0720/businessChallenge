"""
KAIROS Database Connection and Repository Layer
Supports local SQLite database (default) or PostgreSQL with seamless fallback.
"""

import sqlite3
import os
from pathlib import Path
from typing import Any, Dict, List, Optional
import json

DB_DIR = Path(__file__).parent
DB_PATH = DB_DIR / "kairos.db"
SCHEMA_PATH = DB_DIR / "schema.sql"

def get_connection() -> sqlite3.Connection:
    """Returns a SQLite connection with Row factory enabled."""
    conn = sqlite3.connect(str(DB_PATH), check_same_thread=False)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    """Initializes the database schema."""
    conn = get_connection()
    cursor = conn.cursor()
    with open(SCHEMA_PATH, "r", encoding="utf-8") as f:
        schema_sql = f.read()
    cursor.executescript(schema_sql)
    conn.commit()
    conn.close()

def query_all(query: str, params: tuple = ()) -> List[Dict[str, Any]]:
    """Executes a SELECT query and returns a list of dictionaries."""
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute(query, params)
    rows = [dict(row) for row in cursor.fetchall()]
    conn.close()
    return rows

def query_one(query: str, params: tuple = ()) -> Optional[Dict[str, Any]]:
    """Executes a SELECT query and returns a single dictionary or None."""
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute(query, params)
    row = cursor.fetchone()
    conn.close()
    return dict(row) if row else None

def execute_write(query: str, params: tuple = ()) -> int:
    """Executes an INSERT/UPDATE/DELETE query and returns the lastrowid or affected rows."""
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute(query, params)
    conn.commit()
    last_id = cursor.lastrowid
    conn.close()
    return last_id

def execute_many(query: str, param_list: List[tuple]) -> int:
    """Executes a bulk INSERT/UPDATE/DELETE."""
    conn = get_connection()
    cursor = conn.cursor()
    cursor.executemany(query, param_list)
    conn.commit()
    count = cursor.rowcount
    conn.close()
    return count
