import React from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

function Reports({ data }) {
  const { transactions } = data
  
  const categoryReport = {}
  transactions.forEach(t => {
    const cat = t.category || 'Other'
    if (!categoryReport[cat]) categoryReport[cat] = { income: 0, expense: 0 }
    if (t.type === 'Income') categoryReport[cat].income += parseFloat(t.amount)
    else categoryReport[cat].expense += parseFloat(t.amount)
  })

  const reportData = Object.entries(categoryReport).map(([name, { income, expense }]) => ({
    category: name,
    income,
    expense
  }))

  return (
    <div>
      <h2>Financial Reports</h2>
      <div className="chart-box" style={{ marginBottom: '40px' }}>
        <h3>Category Analysis</h3>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={reportData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#333" />
            <XAxis dataKey="category" stroke="#999" />
            <YAxis stroke="#999" />
            <Tooltip contentStyle={{ background: '#1a1a1a', border: '1px solid #4CAF50' }} />
            <Legend />
            <Bar dataKey="income" fill="#4CAF50" />
            <Bar dataKey="expense" fill="#FF6B6B" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

export default Reports
