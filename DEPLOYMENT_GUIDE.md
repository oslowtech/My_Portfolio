# Portfolio Deployment Guide

Complete guide to deploy your portfolio with backend and admin panel.

---

## 📋 Table of Contents

1. [Push to GitHub](#1-push-to-github)
2. [Deploy Backend (Railway/Render)](#2-deploy-backend)
3. [Deploy Frontend (GitHub Pages/Vercel/Netlify)](#3-deploy-frontend)
4. [Configure MongoDB Atlas](#4-configure-mongodb-atlas)
5. [Local Development Setup](#5-local-development-setup)

---

## 1. Push to GitHub

### Commit and Push Your Code

```powershell
cd D:\PROJECTS\My_Portfolio

# Stage all files
git add .

# Commit
git commit -m "Add backend API with admin panel and MongoDB integration"

# Push to GitHub
git push origin main
```

**✅ Verify**: Your `.env` file with real credentials should NOT appear on GitHub (it's gitignored).

---

## 2. Deploy Backend

### Option A: Railway (Recommended - Free Tier)

1. **Sign up**: Go to [railway.app](https://railway.app) and sign in with GitHub

2. **Create New Project**:
   - Click "New Project"
   - Select "Deploy from GitHub repo"
   - Choose `oslowtech/My_Portfolio`
   - Railway will auto-detect Node.js

3. **Configure Build**:
   - Click on your service
   - Go to "Settings" → "Start Command"
   - Set: `cd backend && npm install && npm start`
   - Or add to `backend/package.json`:
     ```json
     "scripts": {
       "start": "node server.js",
       "dev": "nodemon server.js",
       "railway": "npm install && npm start"
     }
     ```

4. **Add Environment Variables**:
   - Go to "Variables" tab
   - Add these variables:
     ```
     MONGODB_URI=mongodb+srv://pranjalgiri1122005_db_user:YOUR_PASSWORD@cluster0.ix34qcp.mongodb.net/portfolio?retryWrites=true&w=majority
     JWT_SECRET=your-super-secret-production-key-min-32-chars-random
     PORT=3000
     FRONTEND_URL=https://oslowtech.github.io/My_Portfolio
     NODE_ENV=production
     ```

5. **Get Your Backend URL**:
   - Railway will give you a URL like: `https://your-app.railway.app`
   - Copy this URL (you'll need it for frontend)

### Option B: Render (Free Tier)

1. **Sign up**: Go to [render.com](https://render.com) and sign in with GitHub

2. **Create Web Service**:
   - Click "New" → "Web Service"
   - Connect your GitHub repo: `oslowtech/My_Portfolio`
   - Configure:
     - **Name**: `my-portfolio-backend`
     - **Region**: Choose closest to you
     - **Branch**: `main`
     - **Root Directory**: `backend`
     - **Runtime**: `Node`
     - **Build Command**: `npm install`
     - **Start Command**: `npm start`

3. **Add Environment Variables**:
   ```
   MONGODB_URI=mongodb+srv://pranjalgiri1122005_db_user:YOUR_PASSWORD@cluster0.ix34qcp.mongodb.net/portfolio
   JWT_SECRET=your-super-secret-production-key-min-32-chars-random
   PORT=3000
   FRONTEND_URL=https://oslowtech.github.io/My_Portfolio
   ```

4. **Deploy**: Click "Create Web Service"

5. **Get Your URL**: Copy the provided URL (e.g., `https://my-portfolio-backend.onrender.com`)

---

## 3. Deploy Frontend

### Option A: GitHub Pages (Recommended - Free)

1. **Update Frontend API URL**:
   Edit `js/main.js` and `admin/admin.js`:
   
   ```javascript
   // js/main.js (around line 302)
   const API_BASE = 'https://YOUR-BACKEND-URL.railway.app/api';
   
   // admin/admin.js (around line 7)
   const API_BASE = 'https://YOUR-BACKEND-URL.railway.app/api';
   ```

2. **Enable GitHub Pages**:
   - Go to your repo on GitHub: `https://github.com/oslowtech/My_Portfolio`
   - Click "Settings" → "Pages"
   - Under "Source", select `main` branch
   - Click "Save"
   - Your site will be at: `https://oslowtech.github.io/My_Portfolio/`

3. **Update CORS on Backend**:
   - Go to Railway/Render dashboard
   - Update `FRONTEND_URL` environment variable to:
     ```
     FRONTEND_URL=https://oslowtech.github.io
     ```

### Option B: Vercel (Alternative)

1. **Install Vercel CLI**:
   ```powershell
   npm install -g vercel
   ```

2. **Deploy**:
   ```powershell
   cd D:\PROJECTS\My_Portfolio
   vercel
   ```

3. **Configure**:
   - Follow prompts
   - Set environment variables in Vercel dashboard

### Option C: Netlify (Alternative)

1. **Create `netlify.toml`** in root:
   ```toml
   [build]
     publish = "."
   ```

2. **Deploy**:
   - Go to [netlify.com](https://netlify.com)
   - Click "Add new site" → "Import existing project"
   - Connect GitHub repo
   - Deploy

---

## 4. Configure MongoDB Atlas

### Whitelist Railway/Render IPs

1. **Go to MongoDB Atlas**: [cloud.mongodb.com](https://cloud.mongodb.com)

2. **Network Access**:
   - Click "Network Access" in sidebar
   - Click "Add IP Address"
   - Click "Allow Access from Anywhere" (0.0.0.0/0)
   - **Or** add specific Railway/Render IPs (check their docs)
   - Click "Confirm"

3. **Verify Connection**:
   - Check your Railway/Render logs
   - Should see: `✅ Connected to MongoDB`

---

## 5. Local Development Setup

### For You (Original Developer)

Your current setup already works! Just keep running:
```powershell
# Terminal 1 - Backend
cd D:\PROJECTS\My_Portfolio\backend
npm run dev

# Terminal 2 - Frontend (optional - use Live Server in VS Code)
# Or just open index.html with Live Server extension
```

### For Others (After Cloning Your Repo)

**Prerequisites:**
- Node.js installed
- Git installed

**Setup Steps:**

1. **Clone Repository**:
   ```bash
   git clone https://github.com/oslowtech/My_Portfolio.git
   cd My_Portfolio
   ```

2. **Install Backend Dependencies**:
   ```bash
   cd backend
   npm install
   ```

3. **Configure Environment**:
   ```bash
   # Copy the example file
   cp .env.example .env
   
   # Edit .env and add YOUR credentials
   # On Windows use: copy .env.example .env
   ```

4. **Update `.env`** with their own MongoDB Atlas credentials:
   ```env
   MONGODB_URI=mongodb+srv://THEIR_USERNAME:THEIR_PASSWORD@THEIR_CLUSTER.mongodb.net/portfolio
   JWT_SECRET=their-random-secret-key-min-32-characters
   PORT=3000
   FRONTEND_URL=http://localhost:5500
   ```

5. **Start Backend**:
   ```bash
   npm run dev
   ```

6. **Open Frontend**:
   - Install VS Code extension "Live Server"
   - Right-click `index.html` → "Open with Live Server"
   - Or open `index.html` in browser directly

7. **Create Admin Account**:
   - Visit: `http://localhost:3000/admin`
   - Click "First time? Create Admin Account"
   - Set username, email, password
   - Login with those credentials

---

## 🔧 Configuration Files Summary

### Files That Need Production URLs

1. **`js/main.js`** (line ~302):
   ```javascript
   const API_BASE = 'https://YOUR-BACKEND-URL.railway.app/api';
   ```

2. **`admin/admin.js`** (line ~7):
   ```javascript
   const API_BASE = 'https://YOUR-BACKEND-URL.railway.app/api';
   ```

3. **Backend Environment Variables** (Railway/Render):
   ```env
   MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/portfolio
   JWT_SECRET=production-secret-key-very-long-and-random
   FRONTEND_URL=https://oslowtech.github.io
   PORT=3000
   ```

---

## 🚀 Quick Deployment Checklist

- [ ] Push code to GitHub
- [ ] Create MongoDB Atlas cluster (already done ✅)
- [ ] Deploy backend to Railway/Render
- [ ] Set backend environment variables
- [ ] Copy backend URL
- [ ] Update `js/main.js` with backend URL
- [ ] Update `admin/admin.js` with backend URL
- [ ] Push changes to GitHub
- [ ] Enable GitHub Pages
- [ ] Update backend `FRONTEND_URL` to GitHub Pages URL
- [ ] Test: Visit your GitHub Pages site
- [ ] Test: Try contact form
- [ ] Test: Login to admin panel
- [ ] Create admin account on production

---

## 🔒 Security Notes

1. **Never commit `.env` file** (already in `.gitignore` ✅)
2. **Use strong JWT_SECRET** in production (min 32 random chars)
3. **Change default MongoDB password** after setup
4. **Enable 2FA** on MongoDB Atlas account
5. **Regularly update dependencies**: `npm update`

---

## 📞 Troubleshooting

### "CORS Error" in Browser Console
- **Fix**: Update `FRONTEND_URL` in backend environment variables to match your frontend URL

### "MongoDB Connection Failed"
- **Fix**: Whitelist `0.0.0.0/0` in MongoDB Atlas Network Access

### "Cannot POST /api/contact"
- **Fix**: Verify backend is running and API_BASE URL is correct in `main.js`

### Admin Panel Shows Blank
- **Fix**: Check browser console for errors, verify `admin.js` API_BASE URL

### "Admin already exists" Error
- **Note**: Setup only works once. Use password change feature if needed.

---

## 📚 Additional Resources

- **Railway Docs**: https://docs.railway.app
- **Render Docs**: https://render.com/docs
- **MongoDB Atlas**: https://docs.atlas.mongodb.com
- **GitHub Pages**: https://pages.github.com

---

**🎉 Congratulations!** Your portfolio is now live with a full backend and admin panel!
