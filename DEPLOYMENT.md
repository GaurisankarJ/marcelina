# Deployment Guide - Free Hosting Options

Since this app now uses in-memory storage (no database), it's perfect for free hosting platforms!

## 🚀 Recommended Free Hosting Platforms

### 1. **Render** (Easiest - Recommended)
**Free Tier**: Yes, with limitations (spins down after 15 min inactivity)

**Steps:**
1. Sign up at [render.com](https://render.com)
2. Click "New +" → "Web Service"
3. Connect your GitHub repository
4. Configure:
   - **Name**: `marcelina` (or any name)
   - **Environment**: `Node`
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm start`
   - **Environment Variables**: None needed! (no database)
5. Click "Create Web Service"

**Pros**: Simple, automatic deployments from Git, free SSL
**Cons**: Cold starts after inactivity (first request may be slow)

---

### 2. **Railway** (Best Performance)
**Free Tier**: $5 credit/month (usually enough for small apps)

**Steps:**
1. Sign up at [railway.app](https://railway.app)
2. Click "New Project" → "Deploy from GitHub repo"
3. Select your repository
4. Railway auto-detects Node.js and runs `npm start`
5. No configuration needed!

**Pros**: Fast, no cold starts, great performance
**Cons**: Limited to $5/month credit (usually sufficient)

---

### 3. **Fly.io** (Most Flexible)
**Free Tier**: Yes, with generous limits

**Steps:**
1. Install Fly CLI: `curl -L https://fly.io/install.sh | sh`
2. Sign up: `fly auth signup`
3. Create `fly.toml` in project root (see below)
4. Deploy: `fly deploy`

**fly.toml** (create this file):
```toml
app = "marcelina"
primary_region = "iad"

[build]

[http_service]
  internal_port = 5000
  force_https = true
  auto_stop_machines = true
  auto_start_machines = true
  min_machines_running = 0

[[vm]]
  cpu_kind = "shared"
  cpus = 1
  memory_mb = 256
```

**Pros**: Great free tier, global edge network
**Cons**: Requires CLI setup

---

### 4. **Vercel** (Great for Full-Stack)
**Free Tier**: Yes, generous limits

**Steps:**
1. Sign up at [vercel.com](https://vercel.com)
2. Import your GitHub repository
3. Configure:
   - **Framework Preset**: Other
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist/public`
   - **Install Command**: `npm install`
4. Add `vercel.json` (see below)
5. Deploy!

**vercel.json** (create this file):
```json
{
  "version": 2,
  "builds": [
    {
      "src": "dist/index.cjs",
      "use": "@vercel/node"
    },
    {
      "src": "dist/public/**",
      "use": "@vercel/static"
    }
  ],
  "routes": [
    {
      "src": "/api/(.*)",
      "dest": "dist/index.cjs"
    },
    {
      "src": "/(.*)",
      "dest": "dist/public/$1"
    }
  ]
}
```

**Pros**: Excellent performance, edge network, great DX
**Cons**: Serverless functions have timeout limits

---

### 5. **Replit** (If You Have Replit Account)
**Free Tier**: Yes

Since you already have Replit plugins, you can deploy directly:
1. Import your repo into Replit
2. Replit will auto-detect and run `npm run dev` or `npm start`
3. Click "Run" button

**Pros**: Already configured for Replit
**Cons**: Less control, Replit-specific

---

## 📝 Pre-Deployment Checklist

Before deploying, make sure:

- [ ] `npm run build` works locally
- [ ] `npm start` works locally (test with `PORT=3000 npm start`)
- [ ] No hardcoded localhost URLs in code
- [ ] Environment variables are optional (no database needed!)

## 🔧 Platform-Specific Notes

### Environment Variables
Since we removed the database, you **don't need any environment variables**! The app works out of the box.

### Port Configuration
The app reads `PORT` from environment variables. Most platforms set this automatically, but if needed:
- Render: Auto-detected
- Railway: Auto-detected  
- Fly.io: Set in `fly.toml`
- Vercel: Auto-detected

### Build Process
All platforms will:
1. Run `npm install`
2. Run `npm run build` (creates `dist/` folder)
3. Run `npm start` (serves from `dist/index.cjs`)

## 🎯 Quick Start (Render - Easiest)

1. Push your code to GitHub
2. Go to [render.com](https://render.com) → Sign up
3. New → Web Service → Connect GitHub repo
4. Settings:
   - Build: `npm install && npm run build`
   - Start: `npm start`
5. Deploy!

That's it! Your app will be live at `https://your-app-name.onrender.com`

## 💡 Tips

- **Render**: Free tier spins down after 15 min. First request after inactivity takes ~30 seconds
- **Railway**: Best for always-on apps, uses credits efficiently
- **Fly.io**: Best for global apps, great free tier
- **Vercel**: Best for static + API combo, excellent performance

Since your app uses in-memory storage, data resets on each deployment/restart. This is perfect for demos and personal projects!
