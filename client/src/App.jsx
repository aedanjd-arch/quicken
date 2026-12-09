import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import { format, startOfMonth, endOfMonth, eachDayOfInterval } from 'date-fns';

const API_URL = '/api';
const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

const App = () => {
  const [currentView, setCurrentView] = useState('dashboard');
  const [accounts, setAccounts] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [recurring, setRecurring] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedAccount, setSelectedAccount] = useState(null);
  const [netWorth, setNetWorth] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    type: 'checking',
    amount: 0,
    category: '',
    description: '',
    date: new Date().toISOString().split('T')[0],
    frequency: 'monthly',
    monthlyLimit: 0
  });

  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = async () => {
    try {
      const [acc, trans, bud, cat, net] = await Promise.all([
        axios.get(`${API_URL}/accounts`),
        axios.get(`${API_URL}/transactions`),
        axios.get(`${API_URL}/budgets`),
        axios.get(`${API_URL}/categories`),
        axios.get(`${API_URL}/reports/net-worth`)
      ]);

      setAccounts(acc.data);
      setTransactions(trans.data);
      setBudgets(bud.data);
      setCategories(cat.data);
      setNetWorth(net.data?.total_net_worth || 0);

      if (acc.data.length > 0 && !selectedAccount) {
        setSelectedAccount(acc.data[0].id);
      }
    } catch (err) {
      console.error('Error loading data:', err);
    }
  };

  const openModal = (type) => {
    setModalType(type);
    setFormData({
      name: '',
      type: 'checking',
      amount: 0,
      category: '',
      description: '',
      date: new Date().toISOString().split('T')[0],
      frequency: 'monthly',
      monthlyLimit: 0
    });
    setShowModal(true);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (modalType === 'account') {
        await axios.post(`${API_URL}/accounts`, {
          name: formData.name,
          type: formData.type,
          balance: parseFloat(formData.amount) || 0
        });
      } else if (modalType === 'transaction') {
        await axios.post(`${API_URL}/transactions`, {
          accountId: selectedAccount,
          amount: parseFloat(formData.amount),
          type: formData.type,
          category: formData.category,
          description: formData.description,
          date: formData.date
        });
      } else if (modalType === 'budget') {
        await axios.post(`${API_URL}/budgets`, {
          category: formData.category,
          monthly_limit: parseFloat(formData.monthlyLimit),
          month: new Date().getMonth() + 1,
          year: new Date().getFullYear()
        });
      } else if (modalType === 'recurring') {
        await axios.post(`${API_URL}/recurring`, {
          accountId: selectedAccount,
          amount: parseFloat(formData.amount),
          type: formData.type,
          category: formData.category,
          description: formData.description,
          frequency: formData.frequency,
          nextDate: formData.date
        });
      }
      setShowModal(false);
      loadAllData();
    } catch (err) {
      console.error('Error submitting form:', err);
      alert('Error: ' + err.message);
    }
  };

  const deleteAccount = async (id) => {
    if (window.confirm('Delete this account?')) {
      try {
        await axios.delete(`${API_URL}/accounts/${id}`);
        loadAllData();
      } catch (err) {
        console.error('Error deleting account:', err);
      }
    }
  };

  const deleteTransaction = async (id) => {
    if (window.confirm('Delete this transaction?')) {
      try {
        await axios.delete(`${API_URL}/transactions/${id}`);
        loadAllData();
      } catch (err) {
        console.error('Error deleting transaction:', err);
      }
    }
  };

  const getSpendingData = () => {
    const spending = {};
    const thisMonth = new Date();

    transactions
      .filter(t => {
        const tDate = new Date(t.date);
        return tDate.getMonth() === thisMonth.getMonth() &&
               tDate.getFullYear() === thisMonth.getFullYear() &&
               t.type === 'expense';
      })
      .forEach(t => {
        spending[t.category] = (spending[t.category] || 0) + parseFloat(t.amount);
      });

    return Object.entries(spending).map(([category, amount]) => ({
      name: category || 'Uncategorized',
      value: amount
    }));
  };

  const getIncomeVsExpenseData = () => {
    const data = {};
    transactions.forEach(t => {
      const date = format(new Date(t.date), 'MMM dd');
      if (!data[date]) {
        data[date] = { date, income: 0, expense: 0 };
      }
      if (t.type === 'income') {
        data[date].income += parseFloat(t.amount);
      } else {
        data[date].expense += parseFloat(t.amount);
      }
    });
    return Object.values(data).slice(-30);
  };

  const getBudgetProgress = () => {
    const thisMonth = new Date();
    return budgets.map(budget => {
      const spent = transactions
        .filter(t => t.category === budget.category && t.type === 'expense')
        .reduce((sum, t) => sum + parseFloat(t.amount), 0);
      return {
        ...budget,
        spent,
        remaining: budget.monthly_limit - spent,
        percentage: (spent / budget.monthly_limit) * 100
      };
    });
  };

  const totalIncome = transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + parseFloat(t.amount), 0);

  const totalExpense = transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + parseFloat(t.amount), 0);

  const accountTransactions = transactions.filter(
    t => !selectedAccount || t.account_id === selectedAccount
  );

  return (
    <div className="app-container">
      {/* Sidebar */}
      <div className="sidebar">
        <div style={{ marginBottom: '30px' }}>
          <h2 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '20px' }}>Quicken</h2>
          <div className="nav-menu">
            {[
              { id: 'dashboard', label: '📊 Dashboard' },
              { id: 'accounts', label: '🏦 Accounts' },
              { id: 'transactions', label: '💳 Transactions' },
              { id: 'budgets', label: '💰 Budgets' },
              { id: 'recurring', label: '🔄 Recurring' },
              { id: 'reports', label: '📈 Reports' }
            ].map(item => (
              <button
                key={item.id}
                className={`nav-item ${currentView === item.id ? 'active' : ''}`}
                onClick={() => setCurrentView(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="main-content">
        <div className="header">
          <h1>
            {currentView === 'dashboard' && '📊 Dashboard'}
            {currentView === 'accounts' && '🏦 Accounts'}
            {currentView === 'transactions' && '💳 Transactions'}
            {currentView === 'budgets' && '💰 Budgets'}
            {currentView === 'recurring' && '🔄 Recurring Transactions'}
            {currentView === 'reports' && '📈 Reports'}
          </h1>
          <button className="btn btn-primary" onClick={() => openModal(currentView)}>
            + Add New
          </button>
        </div>

        <div className="content-area">
          {/* Dashboard */}
          {currentView === 'dashboard' && (
            <div className="dashboard">
              <div className="balance-cards">
                <div className="card">
                  <div className="card-title">Net Worth</div>
                  <div className="card-value">${netWorth?.toFixed(2)}</div>
                  <div className="card-subtitle">Total Assets</div>
                </div>
                <div className="card">
                  <div className="card-title">Total Income</div>
                  <div className="card-value" style={{ color: '#10b981' }}>${totalIncome.toFixed(2)}</div>
                  <div className="card-subtitle">This period</div>
                </div>
                <div className="card">
                  <div className="card-title">Total Expenses</div>
                  <div className="card-value" style={{ color: '#ef4444' }}>${totalExpense.toFixed(2)}</div>
                  <div className="card-subtitle">This period</div>
                </div>
                <div className="card">
                  <div className="card-title">Accounts</div>
                  <div className="card-value">{accounts.length}</div>
                  <div className="card-subtitle">Active accounts</div>
                </div>
              </div>

              {/* Quick Stats */}
              <div>
                <h3 style={{ marginBottom: '15px', fontSize: '16px', fontWeight: '600' }}>Account Overview</h3>
                <div className="stats-grid">
                  {accounts.map(account => (
                    <div key={account.id} className="stat-box">
                      <div className="stat-label">{account.name}</div>
                      <div className="stat-value">${parseFloat(account.balance).toFixed(2)}</div>
                      <div className="stat-label" style={{ marginTop: '8px' }}>{account.type}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Income vs Expense Chart */}
              {getIncomeVsExpenseData().length > 0 && (
                <div className="chart-container">
                  <div className="chart-title">Income vs Expenses (Last 30 Days)</div>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={getIncomeVsExpenseData()}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#3d3d3d" />
                      <XAxis dataKey="date" stroke="#b0b0b0" />
                      <YAxis stroke="#b0b0b0" />
                      <Tooltip contentStyle={{ backgroundColor: '#242424', border: '1px solid #3d3d3d' }} />
                      <Legend />
                      <Line type="monotone" dataKey="income" stroke="#10b981" strokeWidth={2} />
                      <Line type="monotone" dataKey="expense" stroke="#ef4444" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}

              {/* Recent Transactions */}
              <div>
                <h3 style={{ marginBottom: '15px', fontSize: '16px', fontWeight: '600' }}>Recent Transactions</h3>
                {accountTransactions.slice(0, 5).map(trans => (
                  <div key={trans.id} className="transaction-item">
                    <div className="transaction-info">
                      <div className="transaction-date">{format(new Date(trans.date), 'MMM dd, yyyy')}</div>
                      <div className="transaction-desc">{trans.description}</div>
                      {trans.category && <span className="transaction-category">{trans.category}</span>}
                    </div>
                    <div className={`transaction-amount ${trans.type === 'income' ? 'amount-income' : 'amount-expense'}`}>
                      {trans.type === 'income' ? '+' : '-'}${parseFloat(trans.amount).toFixed(2)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Accounts */}
          {currentView === 'accounts' && (
            <div>
              <div className="accounts-grid">
                {accounts.map(account => (
                  <div key={account.id} className="account-card">
                    <div className="account-type">{account.type}</div>
                    <div className="account-name">{account.name}</div>
                    <div className="account-balance">${parseFloat(account.balance).toFixed(2)}</div>
                    <div style={{ marginTop: '20px', display: 'flex', gap: '8px' }}>
                      <button
                        className="btn btn-secondary btn-small"
                        onClick={() => setSelectedAccount(account.id)}
                      >
                        Select
                      </button>
                      <button
                        className="btn btn-danger btn-small"
                        onClick={() => deleteAccount(account.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Transactions */}
          {currentView === 'transactions' && (
            <div>
              {selectedAccount && (
                <div style={{ marginBottom: '20px', padding: '10px', backgroundColor: '#2d2d2d', borderRadius: '6px' }}>
                  <small style={{ color: '#b0b0b0' }}>
                    Showing transactions for: <strong>{accounts.find(a => a.id === selectedAccount)?.name}</strong>
                  </small>
                </div>
              )}
              {accountTransactions.map(trans => (
                <div key={trans.id} className="transaction-item">
                  <div className="transaction-info">
                    <div className="transaction-date">{format(new Date(trans.date), 'MMM dd, yyyy')}</div>
                    <div className="transaction-desc">{trans.description}</div>
                    {trans.category && <span className="transaction-category">{trans.category}</span>}
                  </div>
                  <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                    <div className={`transaction-amount ${trans.type === 'income' ? 'amount-income' : 'amount-expense'}`}>
                      {trans.type === 'income' ? '+' : '-'}${parseFloat(trans.amount).toFixed(2)}
                    </div>
                    <button className="btn btn-danger btn-small" onClick={() => deleteTransaction(trans.id)}>
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Budgets */}
          {currentView === 'budgets' && (
            <div>
              {getBudgetProgress().map(budget => (
                <div key={budget.id} className="budget-item">
                  <div className="budget-header">
                    <div className="budget-category">{budget.category}</div>
                    <div className="budget-remaining">
                      ${budget.remaining.toFixed(2)} remaining
                    </div>
                  </div>
                  <div style={{ fontSize: '12px', color: '#b0b0b0', marginBottom: '8px' }}>
                    ${budget.spent.toFixed(2)} of ${budget.monthly_limit.toFixed(2)}
                  </div>
                  <div className="progress-bar">
                    <div
                      className="progress-fill"
                      style={{ width: `${Math.min(budget.percentage, 100)}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Recurring */}
          {currentView === 'recurring' && (
            <div>
              <table>
                <thead>
                  <tr>
                    <th>Description</th>
                    <th>Amount</th>
                    <th>Frequency</th>
                    <th>Next Date</th>
                  </tr>
                </thead>
                <tbody>
                  {recurring.map(rec => (
                    <tr key={rec.id}>
                      <td>{rec.description}</td>
                      <td className={rec.type === 'income' ? 'amount-income' : 'amount-expense'}>
                        {rec.type === 'income' ? '+' : '-'}${parseFloat(rec.amount).toFixed(2)}
                      </td>
                      <td>{rec.frequency}</td>
                      <td>{format(new Date(rec.next_date), 'MMM dd, yyyy')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Reports */}
          {currentView === 'reports' && (
            <div>
              {getSpendingData().length > 0 && (
                <div className="chart-container">
                  <div className="chart-title">Spending by Category</div>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={getSpendingData()}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, value }) => `${name}: $${value.toFixed(2)}`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {getSpendingData().map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => `$${value.toFixed(2)}`} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}

              <div className="chart-container">
                <div className="chart-title">Monthly Summary</div>
                <table>
                  <tbody>
                    <tr>
                      <td><strong>Total Income</strong></td>
                      <td style={{ color: '#10b981', fontWeight: '600' }}>${totalIncome.toFixed(2)}</td>
                    </tr>
                    <tr>
                      <td><strong>Total Expenses</strong></td>
                      <td style={{ color: '#ef4444', fontWeight: '600' }}>${totalExpense.toFixed(2)}</td>
                    </tr>
                    <tr>
                      <td><strong>Net</strong></td>
                      <td style={{ color: totalIncome - totalExpense >= 0 ? '#10b981' : '#ef4444', fontWeight: '600' }}>
                        ${(totalIncome - totalExpense).toFixed(2)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <span>
                {modalType === 'account' && 'Add Account'}
                {modalType === 'transaction' && 'Add Transaction'}
                {modalType === 'budget' && 'Add Budget'}
                {modalType === 'recurring' && 'Add Recurring Transaction'}
              </span>
              <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', color: '#b0b0b0', fontSize: '20px', cursor: 'pointer' }}>×</button>
            </div>

            <form onSubmit={handleSubmit}>
              {modalType === 'account' && (
                <>
                  <div className="form-group">
                    <label>Account Name</label>
                    <input type="text" name="name" value={formData.name} onChange={handleInputChange} required />
                  </div>
                  <div className="form-group">
                    <label>Account Type</label>
                    <select name="type" value={formData.type} onChange={handleInputChange}>
                      <option>checking</option>
                      <option>savings</option>
                      <option>credit_card</option>
                      <option>investment</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Starting Balance</label>
                    <input type="number" step="0.01" name="amount" value={formData.amount} onChange={handleInputChange} />
                  </div>
                </>
              )}

              {modalType === 'transaction' && (
                <>
                  <div className="form-group">
                    <label>Description</label>
                    <input type="text" name="description" value={formData.description} onChange={handleInputChange} required />
                  </div>
                  <div className="form-group">
                    <label>Type</label>
                    <select name="type" value={formData.type} onChange={handleInputChange}>
                      <option value="expense">Expense</option>
                      <option value="income">Income</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Amount</label>
                    <input type="number" step="0.01" name="amount" value={formData.amount} onChange={handleInputChange} required />
                  </div>
                  <div className="form-group">
                    <label>Category</label>
                    <input type="text" name="category" value={formData.category} onChange={handleInputChange} />
                  </div>
                  <div className="form-group">
                    <label>Date</label>
                    <input type="date" name="date" value={formData.date} onChange={handleInputChange} />
                  </div>
                </>
              )}

              {modalType === 'budget' && (
                <>
                  <div className="form-group">
                    <label>Category</label>
                    <input type="text" name="category" value={formData.category} onChange={handleInputChange} required />
                  </div>
                  <div className="form-group">
                    <label>Monthly Limit</label>
                    <input type="number" step="0.01" name="monthlyLimit" value={formData.monthlyLimit} onChange={handleInputChange} required />
                  </div>
                </>
              )}

              {modalType === 'recurring' && (
                <>
                  <div className="form-group">
                    <label>Description</label>
                    <input type="text" name="description" value={formData.description} onChange={handleInputChange} required />
                  </div>
                  <div className="form-group">
                    <label>Type</label>
                    <select name="type" value={formData.type} onChange={handleInputChange}>
                      <option value="expense">Expense</option>
                      <option value="income">Income</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Amount</label>
                    <input type="number" step="0.01" name="amount" value={formData.amount} onChange={handleInputChange} required />
                  </div>
                  <div className="form-group">
                    <label>Frequency</label>
                    <select name="frequency" value={formData.frequency} onChange={handleInputChange}>
                      <option>weekly</option>
                      <option>monthly</option>
                      <option>yearly</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Next Date</label>
                    <input type="date" name="date" value={formData.date} onChange={handleInputChange} />
                  </div>
                </>
              )}

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Create</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
