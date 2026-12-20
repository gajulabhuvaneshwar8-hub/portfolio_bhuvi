# Gajula Bhuvaneshwar — AI/ML Engineer Portfolio & Admin CMS

A production-quality personal portfolio website and protected admin content management system for **Gajula Bhuvaneshwar**, built with **React + Vite + Tailwind CSS** on the frontend and **FastAPI + SQLite + SQLAlchemy** on the backend.

## Architecture

- `frontend/`: React 18, Vite, Tailwind CSS, React Router, Lucide React
- `backend/`: FastAPI, SQLAlchemy 2.0, SQLite (WAL mode), Pydantic v2, Argon2 (`argon2-cffi`), JWT HTTP-only cookie authentication
- `render.yaml`: Render Blueprint defining the Python web service and persistent disk (`/var/data`)
- `frontend/vercel.json`: Vercel SPA rewrites and security headers

## Local Development

### 1. Backend Setup

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env
# Edit backend/.env with SECRET_KEY, ADMIN_EMAIL, and ADMIN_PASSWORD (or ADMIN_PASSWORD_HASH)
uvicorn app.main:app --reload --port 8000
```

Configure or rotate the single authorized admin password interactively:

```powershell
cd backend
.\.venv\Scripts\python.exe -m app.set_admin
```

Generate a production Argon2 hash for `ADMIN_PASSWORD_HASH`:

```powershell
cd backend
.\.venv\Scripts\python.exe -m app.hash_password
```

### 2. Frontend Setup

```powershell
cd frontend
npm install
copy .env.example .env
npm run dev
```

Open `http://localhost:5173` for the public portfolio and `http://localhost:5173/admin/login` for the Admin Dashboard.

### 3. Running Tests

```powershell
cd backend
.\.venv\Scripts\python.exe -m pytest -v
```

## Security Model

- **Read-only public access**: Public visitors can only read portfolio content (`GET /api/*`) and submit the validated contact form (`POST /api/contact`).
- **No public registration**: Only one authorized admin account exists, seeded from environment variables or `app.set_admin`.
- **Argon2 + HTTP-only cookies**: Passwords are hashed with Argon2id. Admin sessions use signed JWT tokens stored in `HttpOnly` cookies with `Secure` + `SameSite` flags enforced in production.
- **Brute-force protection**: `POST /api/auth/login` rate-limits repeated failed attempts per client IP (`429 Too Many Requests`).
- **Server-side authorization**: Every `POST`, `PUT`, `PATCH`, and `DELETE` admin endpoint enforces `Depends(get_current_admin)` and returns HTTP `401`/`403` to unauthorized callers.
- **Upload validation**: Images (PNG/JPEG/WEBP ≤ 5 MB) and Resumes (PDF ≤ 10 MB) are validated by extension, MIME type, size limit, and magic-byte headers.

## Deployment (Render + Vercel)

See [render.yaml](render.yaml) and [frontend/vercel.json](frontend/vercel.json):

1. Push the repository to a **private or public GitHub repository** (`.gitignore` excludes `.env`, `*.db`, `uploads/`, `node_modules/`, `.venv/`, and `dist/`).
2. Deploy the backend on **Render** with a persistent disk mounted at `/var/data` (`DATABASE_URL=sqlite:////var/data/portfolio.db`, `UPLOAD_DIR=/var/data/uploads`, `ENVIRONMENT=production`, `COOKIE_SECURE=true`, `COOKIE_SAMESITE=none`).
3. Deploy the frontend on **Vercel** (`Root Directory: frontend`, `VITE_API_URL=https://<your-render-service>.onrender.com`).
4. Set Render's `CORS_ORIGINS` to your exact HTTPS Vercel (and custom) origin(s).
