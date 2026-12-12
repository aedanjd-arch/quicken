import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../client/dist')));

// In-memory database (persists to JSON file)
const dbFile = path.join(__dirname, '../db.json');

let db = {
  currentProfile: 'real',
  profiles: {
    real: {
      name: 'Real',
      accounts: [],
      transactions: [],
      budgets: [],
      categories: []
    },
    larp: {
      name: 'Demo/LARP',
      accounts: [],
      transactions: [],
      budgets: [],
      categories: []
    }
  }
};

// Get current profile data
function getCurrentProfile() {
  const profileKey = db.currentProfile;
  return db.profiles[profileKey] || db.profiles.real;
}

// Load from file
function loadDb() {
  try {
    if (fs.existsSync(dbFile)) {
      const data = fs.readFileSync(dbFile, 'utf8');
      const loaded = JSON.parse(data);

      // Migration: convert old flat structure to new profile structure
      if (loaded.accounts && !loaded.profiles) {
        db.profiles.real.accounts = loaded.accounts;
        db.profiles.real.transactions = loaded.transactions || [];
        db.profiles.real.budgets = loaded.budgets || [];
        saveDb(); // Save the migrated structure
      } else {
        db = loaded;
      }
    }
  } catch (err) {
    console.error('Error loading database:', err);
  }
}

// Save to file
function saveDb() {
  try {
    fs.writeFileSync(dbFile, JSON.stringify(db, null, 2));
  } catch (err) {
    console.error('Error saving database:', err);
  }
}

loadDb();

// PROFILE API
app.get('/api/profiles', (req, res) => {
  const profiles = Object.entries(db.profiles).map(([key, profile]) => ({
    key,
    name: profile.name,
    isActive: db.currentProfile === key
  }));
  res.json(profiles);
});

// SPECIFIC ROUTES FIRST (before parameterized routes)
app.post('/api/profiles/create', (req, res) => {
  try {
    const { name } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'Profile name required' });
    }

    const key = name.toLowerCase().replace(/\s+/g, '_');
    if (db.profiles[key]) {
      return res.status(400).json({ error: 'Profile already exists' });
    }

    db.profiles[key] = {
      name: name,
      accounts: [],
      transactions: [],
      budgets: [],
      categories: []
    };
    saveDb();
    res.json({ key, name });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PARAMETERIZED ROUTES AFTER (these match :key)
app.post('/api/profiles/:key', (req, res) => {
  if (db.profiles[req.params.key]) {
    db.currentProfile = req.params.key;
    saveDb();
    res.json({ currentProfile: db.currentProfile });
  } else {
    res.status(404).json({ error: 'Profile not found' });
  }
});

app.delete('/api/profiles/:key', (req, res) => {
  try {
    const key = req.params.key;
    if (key === 'real' || key === 'larp') {
      return res.status(400).json({ error: 'Cannot delete default profiles' });
    }
    if (!db.profiles[key]) {
      return res.status(404).json({ error: 'Profile not found' });
    }
    if (db.currentProfile === key) {
      return res.status(400).json({ error: 'Cannot delete active profile' });
    }

    delete db.profiles[key];
    saveDb();
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ACCOUNTS API
app.get('/api/accounts', (req, res) => {
  res.json(getCurrentProfile().accounts);
});

app.post('/api/accounts', (req, res) => {
  try {
    const { name, type, balance } = req.body;
    const profile = getCurrentProfile();
    const account = {
      id: Date.now(),
      name,
      type,
      balance: parseFloat(balance) || 0,
      created_at: new Date().toISOString()
    };
    profile.accounts.push(account);
    saveDb();
    res.json(account);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.delete('/api/accounts/:id', (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const profile = getCurrentProfile();
    profile.accounts = profile.accounts.filter(a => a.id !== id);
    saveDb();
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// TRANSACTIONS API
app.get('/api/transactions', (req, res) => {
  res.json(getCurrentProfile().transactions);
});

app.post('/api/transactions', (req, res) => {
  try {
    const { account_id, amount, type, description, category } = req.body;
    const profile = getCurrentProfile();
    const transaction = {
      id: Date.now(),
      account_id,
      amount: parseFloat(amount),
      type,
      description,
      category: category || 'Other',
      date: new Date().toISOString().split('T')[0],
      created_at: new Date().toISOString()
    };
    profile.transactions.push(transaction);

    // Update account balance
    const account = profile.accounts.find(a => a.id === account_id);
    if (account) {
      if (type === 'Income') {
        account.balance += parseFloat(amount);
      } else {
        account.balance -= parseFloat(amount);
      }
    }

    saveDb();
    res.json(transaction);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.delete('/api/transactions/:id', (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const profile = getCurrentProfile();
    const transaction = profile.transactions.find(t => t.id === id);

    // Reverse the transaction on the account
    if (transaction) {
      const account = profile.accounts.find(a => a.id === transaction.account_id);
      if (account) {
        if (transaction.type === 'Income') {
          account.balance -= parseFloat(transaction.amount);
        } else {
          account.balance += parseFloat(transaction.amount);
        }
      }
    }

    profile.transactions = profile.transactions.filter(t => t.id !== id);
    saveDb();
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// BUDGETS API
app.get('/api/budgets', (req, res) => {
  res.json(getCurrentProfile().budgets);
});

app.post('/api/budgets', (req, res) => {
  try {
    const { category, limit_amount } = req.body;
    const profile = getCurrentProfile();
    const budget = {
      id: Date.now(),
      category,
      limit_amount: parseFloat(limit_amount),
      created_at: new Date().toISOString()
    };
    profile.budgets.push(budget);
    saveDb();
    res.json(budget);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Catch-all for React routing
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../client/dist/index.html'));
});

app.listen(PORT, () => {
  console.log(`\n🚀 Quicken Finance Pro running at http://localhost:${PORT}\n📊 Database: In-memory (auto-saved to db.json)\n`);
});
