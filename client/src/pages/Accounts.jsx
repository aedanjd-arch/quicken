import React, { useState } from 'react'
import axios from 'axios'

function Accounts({ data, onUpdate }) {
  const [form, setForm] = useState({ name: '', type: 'Checking', balance: 0 })
  const [editing, setEditing] = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      await axios.post('/api/accounts', form)
      setForm({ name: '', type: 'Checking', balance: 0 })
      onUpdate()
    } catch (err) {
      alert('Error: ' + err.message)
    }
  }

  const handleDelete = async (id) => {
    if (confirm('Delete this account?')) {
      try {
        await axios.delete(`/api/accounts/${id}`)
        onUpdate()
      } catch (err) {
        alert('Error deleting account: ' + err.message)
      }
    }
  }

  return (
    <div>
      <h2>Accounts</h2>
      <div className="form-box" style={{ marginBottom: '30px' }}>
        <h3>Add New Account</h3>
        <form onSubmit={handleSubmit}>
          <input type="text" placeholder="Account Name" value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} required />
          <select value={form.type} onChange={(e) => setForm({...form, type: e.target.value})}>
            <option>Checking</option>
            <option>Savings</option>
            <option>Credit Card</option>
            <option>Investment</option>
          </select>
          <input type="number" placeholder="Balance" value={form.balance} onChange={(e) => setForm({...form, balance: parseFloat(e.target.value) || 0})} />
          <button type="submit">Add Account</button>
        </form>
      </div>

      <div className="accounts-grid">
        {data.accounts.map((acc, i) => (
          <div key={i} className="account-card">
            <h4>{acc.name}</h4>
            <div className="account-type">{acc.type}</div>
            <div className="account-balance">${parseFloat(acc.balance || 0).toFixed(2)}</div>
            <button onClick={() => handleDelete(acc.id)} style={{ marginTop: '12px', background: '#dc2626' }}>Delete</button>
          </div>
        ))}
      </div>
    </div>
  )
}

export default Accounts
