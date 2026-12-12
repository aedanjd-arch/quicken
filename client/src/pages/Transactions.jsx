import React, { useState } from 'react'
import axios from 'axios'

function Transactions({ data, onUpdate }) {
  const [form, setForm] = useState({ account_id: 1, amount: 0, type: 'Expense', description: '', category: 'Other' })

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      await axios.post('/api/transactions', form)
      setForm({ account_id: 1, amount: 0, type: 'Expense', description: '', category: 'Other' })
      onUpdate()
    } catch (err) {
      alert('Error: ' + err.message)
    }
  }

  const handleDelete = async (id) => {
    if (confirm('Delete this transaction?')) {
      try {
        await axios.delete(`/api/transactions/${id}`)
        onUpdate()
      } catch (err) {
        alert('Error deleting transaction: ' + err.message)
      }
    }
  }

  return (
    <div>
      <h2>Transactions</h2>
      <div className="form-box" style={{ marginBottom: '30px' }}>
        <h3>Add Transaction</h3>
        <form onSubmit={handleSubmit}>
          <input type="number" placeholder="Amount" value={form.amount} onChange={(e) => setForm({...form, amount: parseFloat(e.target.value) || 0})} required />
          <select value={form.type} onChange={(e) => setForm({...form, type: e.target.value})}>
            <option>Income</option>
            <option>Expense</option>
          </select>
          <input type="text" placeholder="Description" value={form.description} onChange={(e) => setForm({...form, description: e.target.value})} />
          <select value={form.category} onChange={(e) => setForm({...form, category: e.target.value})}>
            <option>Other</option>
            <option>Groceries</option>
            <option>Rent</option>
            <option>Utilities</option>
            <option>Entertainment</option>
            <option>Transport</option>
            <option>Health</option>
            <option>Salary</option>
            <option>Bonus</option>
          </select>
          <button type="submit">Add Transaction</button>
        </form>
      </div>

      <div className="transactions-table">
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Description</th>
              <th>Category</th>
              <th>Type</th>
              <th>Amount</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {data.transactions.slice(0, 50).map((t, i) => (
              <tr key={i} className={t.type === 'Income' ? 'income-row' : 'expense-row'}>
                <td>{t.date}</td>
                <td>{t.description || '-'}</td>
                <td>{t.category || 'Other'}</td>
                <td>{t.type}</td>
                <td className={t.type === 'Income' ? 'amount-income' : 'amount-expense'}>
                  {t.type === 'Income' ? '+' : '-'}${Math.abs(parseFloat(t.amount)).toFixed(2)}
                </td>
                <td><button onClick={() => handleDelete(t.id)} style={{ background: '#dc2626', padding: '4px 8px', fontSize: '12px' }}>Delete</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default Transactions
