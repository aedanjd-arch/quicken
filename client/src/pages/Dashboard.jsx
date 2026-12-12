import React from 'react'
import { BarChart, Bar, PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { format, startOfMonth, endOfMonth, eachDayOfInterval } from 'date-fns'
import './Dashboard.css'

function Dashboard({ data }) {
  const { accounts, transactions } = data

  const netWorth = accounts.reduce((sum, a) => sum + (parseFloat(a.balance) || 0), 0)
  const income = transactions.filter(t => t.type === 'Income').reduce((sum, t) => sum + parseFloat(t.amount), 0)
  const expenses = transactions.filter(t => t.type === 'Expense').reduce((sum, t) => sum + Math.abs(parseFloat(t.amount)), 0)

  const categoryData = {}
  transactions.forEach(t => {
    const cat = t.category || 'Uncategorized'
    categoryData[cat] = (categoryData[cat] || 0) + Math.abs(parseFloat(t.amount))
  })
  const pieData = Object.entries(categoryData).map(([name, value]) => ({ name, value }))

  const today = new Date()
  const monthStart = startOfMonth(today)
  const monthEnd = endOfMonth(today)
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd })
  
  const lineData = days.map(day => {
    const dayStr = format(day, 'yyyy-MM-dd')
    const dayTx = transactions.filter(t => t.date && t.date.startsWith(dayStr))
    const dayIncome = dayTx.filter(t => t.type === 'Income').reduce((s, t) => s + parseFloat(t.amount), 0)
    const dayExpense = dayTx.filter(t => t.type === 'Expense').reduce((s, t) => s + Math.abs(parseFloat(t.amount)), 0)
    return { date: format(day, 'MMM dd'), income: dayIncome, expense: dayExpense }
  })

  return (
    <div className="dashboard">
      <div className="stats-grid">
        <div className="stat-card">
          <h3>Net Worth</h3>
          <div className="stat-value" style={{ color: netWorth >= 0 ? '#f97316' : '#ef4444' }}>
            ${netWorth.toFixed(2)}
          </div>
          <div className="stat-detail">{accounts.length} {accounts.length === 1 ? 'account' : 'accounts'}</div>
        </div>
        <div className="stat-card">
          <h3>Income</h3>
          <div className="stat-value" style={{ color: '#f97316' }}>
            ${income.toFixed(2)}
          </div>
          <div className="stat-detail">This month</div>
        </div>
        <div className="stat-card">
          <h3>Expenses</h3>
          <div className="stat-value" style={{ color: '#ef4444' }}>
            ${expenses.toFixed(2)}
          </div>
          <div className="stat-detail">This month</div>
        </div>
        <div className="stat-card">
          <h3>Balance</h3>
          <div className="stat-value" style={{ color: income - expenses >= 0 ? '#f97316' : '#ef4444' }}>
            ${(income - expenses).toFixed(2)}
          </div>
          <div className="stat-detail">Income minus expenses</div>
        </div>
      </div>

      {pieData.length > 0 && (
        <div className="chart-box">
          <h3>Where Your Money Goes</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" labelLine={false} label={({ name, value }) => `${name}: $${value.toFixed(0)}`} outerRadius={80} fill="#f97316" dataKey="value">
                {pieData.map((entry, index) => <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#1f2937' : '#6b7280'} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}

      {lineData.some(d => d.income > 0 || d.expense > 0) && (
        <div className="chart-box">
          <h3>Daily Activity</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={lineData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="date" stroke="#6b7280" />
              <YAxis stroke="#6b7280" />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="income" stroke="#f97316" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="expense" stroke="#ef4444" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {transactions.length > 0 && (
        <div className="recent-section">
          <h3>Recent Activity</h3>
          <div className="transaction-list">
            {transactions.slice(0, 10).map((t, i) => (
              <div key={i} className="transaction-item">
                <div>
                  <div className="tx-desc">{t.description || 'Transaction'}</div>
                  <div className="tx-category">{t.category || 'Uncategorized'}</div>
                </div>
                <div className={`tx-amount ${t.type === 'Income' ? 'income' : 'expense'}`}>
                  {t.type === 'Income' ? '+' : '−'}${Math.abs(parseFloat(t.amount)).toFixed(2)}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default Dashboard
