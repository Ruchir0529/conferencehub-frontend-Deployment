# Conference Hub — Deployment Guide
## Railway (Backend) + Vercel (Frontend)

---

## STEP 1 — Deploy Backend on Railway

### 1.1 Push backend to GitHub
```bash
cd backend
git init
git add .
git commit -m "Initial commit - Conference Hub Backend"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/conferencehub-backend.git
git push -u origin main
```

### 1.2 Create Railway project
1. Go to https://railway.app → Sign up with GitHub
2. Click **New Project** → **Deploy from GitHub repo**
3. Select your `conferencehub-backend` repo
4. Railway starts building automatically

### 1.3 Add MySQL database
1. In your Railway project dashboard → click **+ New**
2. Select **Database** → **MySQL**
3. Railway creates MySQL instantly ✅

### 1.4 Set environment variables
Click your **backend service** → **Variables** tab → add these:

| Variable         | Value                                      |
|------------------|--------------------------------------------|
| MYSQL_URL        | Click "Add Reference" → select MYSQL_URL   |
| MYSQLUSER        | Click "Add Reference" → select MYSQLUSER   |
| MYSQLPASSWORD    | Click "Add Reference" → select MYSQLPASSWORD |
| JWT_SECRET       | ConferenceHubSecretKey2024VeryLong         |
| PORT             | 8080                                       |

### 1.5 Generate public URL
Click your backend service → **Settings** → **Networking** → **Generate Domain**

You'll get a URL like:
```
https://conferencehub-backend-production.up.railway.app
```
**COPY THIS URL — you need it for the frontend.**

### 1.6 Verify backend is live
Open in browser:
```
https://YOUR-RAILWAY-URL.up.railway.app/api/conferences
```
You should see: `[]`  ← Backend is working ✅

---

## STEP 2 — Configure Frontend with Railway URL

### 2.1 Update VITE_API_URL
You do NOT need to edit any code file. You will set this as an environment variable in Vercel (Step 3.4).

Just note your Railway URL from Step 1.5.

---

## STEP 3 — Deploy Frontend on Vercel

### 3.1 Push frontend to GitHub
```bash
cd conferencehub-react
git init
git add .
git commit -m "Initial commit - Conference Hub Frontend"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/conferencehub-frontend.git
git push -u origin main
```

### 3.2 Create Vercel project
1. Go to https://vercel.com → Sign up with GitHub
2. Click **Add New Project**
3. Click **Import** next to your `conferencehub-frontend` repo

### 3.3 Configure build settings
Vercel auto-detects Vite. Confirm these settings:

| Setting          | Value         |
|------------------|---------------|
| Framework Preset | Vite          |
| Build Command    | npm run build |
| Output Directory | dist          |
| Install Command  | npm install   |

### 3.4 Set environment variable (IMPORTANT)
Before clicking Deploy, click **Environment Variables** and add:

| Name           | Value                                                        |
|----------------|--------------------------------------------------------------|
| VITE_API_URL   | https://YOUR-RAILWAY-URL.up.railway.app/api                 |

Example:
```
VITE_API_URL = https://conferencehub-backend-production.up.railway.app/api
```

### 3.5 Deploy
Click **Deploy** → wait ~2 minutes

You'll get a URL like:
```
https://conferencehub-frontend.vercel.app
```

---

## STEP 4 — Test Full Flow

Open your Vercel URL and verify:
- ✅ Home page loads with conferences
- ✅ Login: admin@conferencehub.com / Admin@123
- ✅ Login: ruchir@conferencehub.com / Ruchir@123
- ✅ Login: examiner@conferencehub.com / Exam@123
- ✅ Signup creates new participant account
- ✅ Register for conference works
- ✅ Admin dashboard shows stats
- ✅ Submit paper works

---

## Admin Credentials (seeded automatically)

| Name          | Email                        | Password    | Role  |
|---------------|------------------------------|-------------|-------|
| System Admin  | admin@conferencehub.com      | Admin@123   | ADMIN |
| Ruchir Admin  | ruchir@conferencehub.com     | Ruchir@123  | ADMIN |
| Examiner      | examiner@conferencehub.com   | Exam@123    | ADMIN |

**To add more admins:** Edit `DataInitializer.java` → add to the `admins` array → push to GitHub → Railway auto-redeploys.

---

## Troubleshooting

| Problem | Fix |
|---------|-----|
| CORS error in browser | Make sure VITE_API_URL is set correctly in Vercel |
| 404 on page refresh | vercel.json rewrites are included — should work automatically |
| Railway build fails | Check that pom.xml is in the repo root (not in a subfolder) |
| MySQL connection error | Verify MYSQL_URL, MYSQLUSER, MYSQLPASSWORD are set in Railway Variables |
| Registration failed | Check Railway logs — backend may be sleeping (free tier) |
| Backend sleeping | Railway free tier sleeps after inactivity — first request takes ~30 seconds |

---

## Architecture

```
User Browser
     │
     ▼
Vercel  →  https://conferencehub-frontend.vercel.app
React + Vite (static)
     │
     │  axios HTTP calls with VITE_API_URL
     ▼
Railway  →  https://conferencehub-backend.up.railway.app/api
Spring Boot 3.2 + JWT Auth
     │
     │  JPA / Hibernate
     ▼
Railway MySQL
Auto-created tables + seeded data on first boot
```
