# Sloxmart — Ecommerce Starter (Free-deploy ready)

This repo is prepared to deploy free using:
- **Render (free tier)** for the backend (Express + SQLite)
- **Vercel (free tier)** for the frontend (Vite + React)
- **Local base64 fallback** for image uploads (no S3 required)

## What I changed for you
- Brand name: **Sloxmart**
- Frontend branding and logo placeholder
- Admin image upload endpoint uses S3 if configured, otherwise returns a `data:` URL (base64) for local dev
- Cart persistence, orders endpoints, admin panel, and auth are included
- `vercel.json` and `render.yaml` included for easy deploy

## Quick local run (recommended for development)
1. Backend
   - cd backend
   - npm install
   - npm run seed
   - npm start
   - Backend runs: http://localhost:4000

2. Frontend
   - cd frontend
   - npm install
   - npm run dev
   - Frontend usually: http://localhost:5173

Admin login:
  email: admin@example.com
  password: password123

---

## Deploying (free) — steps

### 1) Push your repo to GitHub
- Create a new GitHub repository and push this project.

### 2) Deploy backend to Render
- Go to https://render.com and create an account (free).
- Click **New** → **Web Service** → **Connect a repository** → choose your repo.
- For the **Root** set it to your repository root.
- Set the **Build Command** to: `cd backend && npm install`
- Set the **Start Command** to: `node backend/server.js`
- Add environment variables in Render dashboard (Settings → Environment):
  - JWT_SECRET (set a strong secret)
  - STRIPE_SECRET (optional — test mode ok)
  - FRONTEND_URL — your Vercel URL (set after frontend deploy)
  - (Optional) S3_BUCKET, AWS keys if you decide to enable S3 later
- Deploy. Render will provide a URL like `https://sloxmart-backend.onrender.com`

### 3) Deploy frontend to Vercel
- Go to https://vercel.com and sign up (free).
- Click **New Project** → Import from GitHub → choose this repo.
- For Build & Output Settings (Vite):
  - Framework Preset: `Other`
  - Build Command: `npm run build`
  - Output Directory: `dist`
- Set Environment Variable:
  - VITE_API_URL = `https://<your-render-backend-url>`
- Deploy. Vercel will provide a URL like `https://sloxmart.vercel.app`

### 4) Finalize
- Update `FRONTEND_URL` in Render to the Vercel URL.
- Test admin upload: log in (admin@example.com / password123) and try uploading an image — it will return a `data:` URL if S3 not configured.

## Notes
- Render free service may spin down after inactivity — expect a small cold-start delay on first request.
- For production, consider switching from SQLite to Postgres (Render offers managed Postgres).
- If you later enable S3, update Render env vars with AWS credentials and S3 bucket.

---

If you want, I can:
- Walk you step-by-step while you connect the GitHub repo and create the Render/Vercel services.
- Or, prepare Deploy buttons or GitHub Actions to automate deploy (optional).

