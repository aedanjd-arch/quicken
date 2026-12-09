# Deploy Quicken Finance to Railway

## Step-by-Step Deployment Guide

### Step 1: Prepare Your Code for GitHub

1. Open Terminal and navigate to the project folder:
```bash
cd /path/to/quicken-finance
```

2. Initialize git and push to GitHub:
```bash
git init
git add .
git commit -m "Initial commit: Quicken Finance app"
git branch -M main
```

3. Create a new repository on GitHub.com
   - Go to https://github.com/new
   - Name it `quicken-finance`
   - Click "Create repository"
   - Copy the repository URL

4. Push your code:
```bash
git remote add origin https://github.com/YOUR_USERNAME/quicken-finance.git
git push -u origin main
```

### Step 2: Create Railway Account

1. Go to https://railway.app
2. Sign up with GitHub (easiest option)
3. Authorize Railway to access your GitHub

### Step 3: Deploy to Railway

1. In Railway dashboard, click **"New Project"**
2. Select **"Deploy from GitHub repo"**
3. Find and select **`quicken-finance`** repository
4. Railway will auto-detect the project structure
5. Click **"Deploy"**

### Step 4: Add PostgreSQL Database

1. In your Railway project, click **"+ New"**
2. Select **"Database"** → **"PostgreSQL"**
3. Railway automatically provisions a PostgreSQL instance
4. The `DATABASE_URL` will be set automatically

### Step 5: Configure Environment Variables

1. Go to your Railway project settings
2. Add variable if not auto-added:
   - `DATABASE_URL` (auto-added by Railway)
   - `NODE_ENV`: `production`
   - `PORT`: `5000`

### Step 6: Deploy

1. Click the **"Deploy"** button on your app service
2. Wait for build to complete (2-3 minutes)
3. Once deployed, you'll see a live URL like:
   ```
   https://quicken-finance-prod-randomid.railway.app
   ```

### Step 7: Access Your App

1. Click the URL from Railway dashboard
2. Your Quicken Finance app is now **live and accessible from anywhere!**
3. Create accounts, add transactions, track budgets from any device

## What Railway Provides

✅ **Automatic Scaling** - Handles traffic spikes
✅ **Free SSL** - HTTPS included
✅ **PostgreSQL Database** - Fully managed
✅ **Environment Variables** - Secure config
✅ **Build Logs** - See deployment progress
✅ **Custom Domain** (paid) - Use your own domain

## Troubleshooting

### App won't start?
- Check build logs in Railway dashboard
- Ensure all dependencies are in package.json
- Verify DATABASE_URL is set

### Database connection error?
- Check DATABASE_URL is correct
- Wait for PostgreSQL to fully initialize (~1 min)
- Railway auto-creates tables on first run

### Port issues?
- Railway assigns a port automatically
- Don't hardcode port 5000 in production
- Use `process.env.PORT || 5000`

## Monitoring Your App

1. **View Logs**: Railway → Deployments → View Logs
2. **Monitor Performance**: View CPU, Memory usage
3. **Redeploy**: Push new code to GitHub, Railway auto-deploys
4. **Check Status**: Railway shows green checkmark when running

## Next Steps

- **Custom Domain** - Add your own domain ($12/month)
- **Backups** - Configure PostgreSQL backups
- **Team Members** - Invite others to manage the project
- **Environment Secrets** - Store API keys securely

## Sharing Your App

1. Send the URL to anyone
2. They can use it without installation
3. All data stored in cloud PostgreSQL
4. Access 24/7 from any device

**Your Quicken Finance app is now live on the cloud!** 🚀
