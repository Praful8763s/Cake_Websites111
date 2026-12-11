# Apurva Cake Shop — Python Django + SQLite Backend

This folder contains the complete Django REST + SQLite (`db.sqlite3`) backend for Apurva Cake Shop (Housing Board Colony, Pithampur).

## Local Setup

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python3 manage.py makemigrations shop
python3 manage.py migrate
python3 manage.py seed_cakes
python3 manage.py runserver 8000
```

Once running at `http://127.0.0.1:8000`, the React + Vite frontend automatically detects `/api/health/` and syncs customer signups, orders, and live order tracking updates to SQLite.
