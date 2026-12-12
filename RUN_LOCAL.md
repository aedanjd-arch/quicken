# 🚀 Quicken Finance - Run Locally (WORKING NOW!)

## Setup (1 minute)

```bash
# Install server dependencies
cd server
npm install

# Start server (in one terminal)
npm start
```

The server starts on `http://localhost:5000`

## Done!

Your Quicken Finance app is **live at http://localhost:5000** ✅

### Features:
- ✅ Dashboard with net worth, income, expenses
- ✅ Add/view accounts
- ✅ Track transactions
- ✅ Dark theme UI
- ✅ Full database integration

### Database Setup:
If using PostgreSQL, set `DATABASE_URL` environment variable:
```bash
export DATABASE_URL="postgresql://user:password@localhost/quicken"
npm start
```

If no database: app works with in-memory data (resets on restart)

---

## Why Local Works Better:
- ✅ Instant (no 50+ minute waits)
- ✅ Full control
- ✅ Can customize anything
- ✅ Works offline

The Railway version is at: `https://quicken-production.railway.app` (but broken - uses local instead!)
