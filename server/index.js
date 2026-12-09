import express from 'express';
import cors from 'cors';
import pg from 'pg';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// Database connection
const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../client/dist')));

// Initialize database
async function initDatabase() {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS accounts (
        id SERIAL PRIMARY KEY,
        user_id VARCHAR(255),
        name VARCHAR(255) NOT NULL,
        type VARCHAR(50) NOT NULL,
        balance DECIMAL(15, 2) DEFAULT 0,
        currency VARCHAR(3) DEFAULT 'USD',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS transactions (
        id SERIAL PRIMARY KEY,
        user_id VARCHAR(255),
        account_id INTEGER REFERENCES accounts(id) ON DELETE CASCADE,
        amount DECIMAL(15, 2) NOT NULL,
        type VARCHAR(20) NOT NULL,
        category VARCHAR(100),
        description VARCHAR(500),
        date DATE DEFAULT CURRENT_DATE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS categories (
        id SERIAL PRIMARY KEY,
        user_id VARCHAR(255),
        name VARCHAR(100) NOT NULL,
        type VARCHAR(20) NOT NULL,
        color VARCHAR(7),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS budgets (
        id SERIAL PRIMARY KEY,
        user_id VARCHAR(255),
        category VARCHAR(100),
        monthly_limit DECIMAL(15, 2),
        month INTEGER,
        year INTEGER,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS recurring_transactions (
        id SERIAL PRIMARY KEY,
        user_id VARCHAR(255),
        account_id INTEGER REFERENCES accounts(id) ON DELETE CASCADE,
        amount DECIMAL(15, 2) NOT NULL,
        type VARCHAR(20) NOT NULL,
        category VARCHAR(100),
        description VARCHAR(500),
        frequency VARCHAR(20),
        next_date DATE,
        is_active BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log('Database initialized');
  } catch (err) {
    console.error('Database initialization error:', err);
  }
}

initDatabase();

// ACCOUNTS
app.get('/api/accounts', async (req, res) => {
  try {
    const userId = req.query.userId || 'default';
    const result = await pool.query('SELECT * FROM accounts WHERE user_id = $1 ORDER BY created_at', [userId]);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/accounts', async (req, res) => {
  try {
    const { userId = 'default', name, type, balance = 0, currency = 'USD' } = req.body;
    const result = await pool.query(
      'INSERT INTO accounts (user_id, name, type, balance, currency) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [userId, name, type, balance, currency]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/accounts/:id', async (req, res) => {
  try {
    const { name, type, balance } = req.body;
    const result = await pool.query(
      'UPDATE accounts SET name = $1, type = $2, balance = $3, updated_at = CURRENT_TIMESTAMP WHERE id = $4 RETURNING *',
      [name, type, balance, req.params.id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/accounts/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM accounts WHERE id = $1', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// TRANSACTIONS
app.get('/api/transactions', async (req, res) => {
  try {
    const userId = req.query.userId || 'default';
    const accountId = req.query.accountId;
    let query = 'SELECT * FROM transactions WHERE user_id = $1';
    const params = [userId];

    if (accountId) {
      query += ' AND account_id = $2';
      params.push(accountId);
    }

    query += ' ORDER BY date DESC, created_at DESC';
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/transactions', async (req, res) => {
  try {
    const { userId = 'default', accountId, amount, type, category, description, date } = req.body;
    const result = await pool.query(
      'INSERT INTO transactions (user_id, account_id, amount, type, category, description, date) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *',
      [userId, accountId, amount, type, category, description, date || new Date().toISOString().split('T')[0]]
    );

    // Update account balance
    if (type === 'income') {
      await pool.query('UPDATE accounts SET balance = balance + $1 WHERE id = $2', [amount, accountId]);
    } else {
      await pool.query('UPDATE accounts SET balance = balance - $1 WHERE id = $2', [amount, accountId]);
    }

    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/transactions/:id', async (req, res) => {
  try {
    const { amount, type, category, description, date } = req.body;
    const result = await pool.query(
      'UPDATE transactions SET amount = $1, type = $2, category = $3, description = $4, date = $5, updated_at = CURRENT_TIMESTAMP WHERE id = $6 RETURNING *',
      [amount, type, category, description, date, req.params.id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/transactions/:id', async (req, res) => {
  try {
    const trans = await pool.query('SELECT * FROM transactions WHERE id = $1', [req.params.id]);
    if (trans.rows.length > 0) {
      const t = trans.rows[0];
      if (t.type === 'income') {
        await pool.query('UPDATE accounts SET balance = balance - $1 WHERE id = $2', [t.amount, t.account_id]);
      } else {
        await pool.query('UPDATE accounts SET balance = balance + $1 WHERE id = $2', [t.amount, t.account_id]);
      }
    }
    await pool.query('DELETE FROM transactions WHERE id = $1', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// CATEGORIES
app.get('/api/categories', async (req, res) => {
  try {
    const userId = req.query.userId || 'default';
    const result = await pool.query('SELECT * FROM categories WHERE user_id = $1 ORDER BY name', [userId]);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/categories', async (req, res) => {
  try {
    const { userId = 'default', name, type, color } = req.body;
    const result = await pool.query(
      'INSERT INTO categories (user_id, name, type, color) VALUES ($1, $2, $3, $4) RETURNING *',
      [userId, name, type, color]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// BUDGETS
app.get('/api/budgets', async (req, res) => {
  try {
    const userId = req.query.userId || 'default';
    const result = await pool.query('SELECT * FROM budgets WHERE user_id = $1', [userId]);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/budgets', async (req, res) => {
  try {
    const { userId = 'default', category, monthly_limit, month, year } = req.body;
    const result = await pool.query(
      'INSERT INTO budgets (user_id, category, monthly_limit, month, year) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [userId, category, monthly_limit, month, year]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/budgets/:id', async (req, res) => {
  try {
    const { monthly_limit } = req.body;
    const result = await pool.query(
      'UPDATE budgets SET monthly_limit = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *',
      [monthly_limit, req.params.id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// RECURRING TRANSACTIONS
app.get('/api/recurring', async (req, res) => {
  try {
    const userId = req.query.userId || 'default';
    const result = await pool.query('SELECT * FROM recurring_transactions WHERE user_id = $1 AND is_active = TRUE', [userId]);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/recurring', async (req, res) => {
  try {
    const { userId = 'default', accountId, amount, type, category, description, frequency, nextDate } = req.body;
    const result = await pool.query(
      'INSERT INTO recurring_transactions (user_id, account_id, amount, type, category, description, frequency, next_date) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *',
      [userId, accountId, amount, type, category, description, frequency, nextDate]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// REPORTS
app.get('/api/reports/net-worth', async (req, res) => {
  try {
    const userId = req.query.userId || 'default';
    const result = await pool.query(
      'SELECT SUM(balance) as total_net_worth FROM accounts WHERE user_id = $1',
      [userId]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/reports/spending', async (req, res) => {
  try {
    const userId = req.query.userId || 'default';
    const month = req.query.month || new Date().getMonth() + 1;
    const year = req.query.year || new Date().getFullYear();

    const result = await pool.query(`
      SELECT
        category,
        type,
        SUM(amount) as total
      FROM transactions
      WHERE user_id = $1
        AND EXTRACT(MONTH FROM date) = $2
        AND EXTRACT(YEAR FROM date) = $3
      GROUP BY category, type
      ORDER BY total DESC
    `, [userId, month, year]);

    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Serve React app
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../client/dist/index.html'));
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
