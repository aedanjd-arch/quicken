# Quicken Finance - Personal Finance Manager

A full-featured personal finance application like Quicken Classic, with accounts, transactions, budgets, recurring payments, and detailed reports.

## Features

✅ **Account Management** - Multiple account types (checking, savings, credit card, investment)
✅ **Transaction Tracking** - Record income and expenses with categories
✅ **Budget Management** - Set and track monthly budgets by category
✅ **Recurring Transactions** - Schedule regular payments and income
✅ **Financial Reports** - Charts and summaries of spending patterns
✅ **Net Worth Tracking** - Monitor total assets across all accounts
✅ **Dark Theme** - Professional dark interface
✅ **Cloud Deployed** - Access from anywhere on Railway

## Tech Stack

- **Frontend:** React 18 + Vite
- **Backend:** Node.js + Express
- **Database:** PostgreSQL
- **Charts:** Recharts
- **Styling:** CSS3 with Dark Theme

## Quick Deploy to Railway

### Prerequisites
- GitHub account (free)
- Railway account (free: https://railway.app)

### Deploy in 5 Minutes

1. **Create a GitHub Repository**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/YOUR_USERNAME/quicken-finance.git
   git branch -M main
   git push -u origin main
   ```

2. **Deploy to Railway**
   - Go to https://railway.app
   - Click "New Project"
   - Select "Deploy from GitHub"
   - Connect your GitHub and select `quicken-finance` repo
   - Railway will auto-detect and deploy
   - Add PostgreSQL plugin (Railway will add it automatically)
   - Set `DATABASE_URL` environment variable
   - Deploy!

3. **Access Your App**
   - Railway provides a URL like `https://quicken-finance-prod.railway.app`
   - Your app is now live and accessible from anywhere

## Local Development

### Install Dependencies
```bash
npm install
cd server && npm install && cd ..
cd client && npm install && cd ..
```

### Setup Database
Create a PostgreSQL database and set `DATABASE_URL`:
```bash
export DATABASE_URL="postgresql://user:password@localhost:5432/quicken_db"
```

### Run Locally
```bash
npm run dev
```
- Frontend: http://localhost:5173
- Backend: http://localhost:5000

## Project Structure

```
quicken-finance/
├── server/              # Express API backend
│   ├── index.js        # API routes and database setup
│   └── package.json
├── client/              # React frontend
│   ├── src/
│   │   ├── App.jsx     # Main app with all features
│   │   ├── index.css   # Dark theme styles
│   │   └── main.jsx
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
├── package.json         # Root package
├── railway.json         # Railway config
├── Procfile            # Process file
└── .env.example        # Environment template
```

## Features Walkthrough

### Dashboard
- Net worth calculation
- Account balances overview
- Income vs expense charts
- Recent transactions

### Accounts
- Create multiple accounts
- Track different types (checking, savings, credit card, investment)
- View balance and account details

### Transactions
- Record income and expenses
- Categorize transactions
- Filter by account
- Delete transactions

### Budgets
- Set monthly budget limits per category
- Visual progress tracking
- Remaining budget calculation

### Recurring
- Schedule regular payments
- Bill reminders
- Income forecasting

### Reports
- Pie chart of spending by category
- Monthly income vs expenses
- Net worth summary

## API Endpoints

```
GET  /api/accounts              - List accounts
POST /api/accounts              - Create account
PUT  /api/accounts/:id          - Update account
DEL  /api/accounts/:id          - Delete account

GET  /api/transactions          - List transactions
POST /api/transactions          - Create transaction
PUT  /api/transactions/:id      - Update transaction
DEL  /api/transactions/:id      - Delete transaction

GET  /api/budgets               - List budgets
POST /api/budgets               - Create budget
PUT  /api/budgets/:id           - Update budget

GET  /api/recurring             - List recurring transactions
POST /api/recurring             - Create recurring

GET  /api/reports/net-worth     - Net worth calculation
GET  /api/reports/spending      - Monthly spending summary
```

## Environment Variables

```
NODE_ENV=production
PORT=5000
DATABASE_URL=postgresql://user:password@host:5432/db
```

## License

MIT
