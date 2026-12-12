import React, { useState } from 'react'

function Budgets({ data }) {
  const [budgets, setBudgets] = useState([
    { category: 'Groceries', limit: 500, spent: 450 },
    { category: 'Utilities', limit: 200, spent: 180 },
    { category: 'Entertainment', limit: 300, spent: 250 },
    { category: 'Transport', limit: 400, spent: 350 },
  ])

  return (
    <div>
      <h2>Budgets</h2>
      <div className="budgets-grid">
        {budgets.map((b, i) => {
          const percentage = (b.spent / b.limit) * 100
          const color = percentage > 90 ? '#f44336' : percentage > 75 ? '#ff9800' : '#4CAF50'
          return (
            <div key={i} className="budget-card">
              <h4>{b.category}</h4>
              <div className="budget-bar">
                <div className="budget-progress" style={{ width: `${Math.min(percentage, 100)}%`, background: color }}></div>
              </div>
              <div className="budget-info">
                <span>${b.spent.toFixed(2)} / ${b.limit.toFixed(2)}</span>
                <span style={{ color }}>{percentage.toFixed(0)}%</span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default Budgets
