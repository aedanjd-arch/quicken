import React, { useState, useEffect } from 'react'
import axios from 'axios'
import Dashboard from './pages/Dashboard'
import Accounts from './pages/Accounts'
import Transactions from './pages/Transactions'
import Budgets from './pages/Budgets'
import Reports from './pages/Reports'
import './App.css'

function App() {
  const [page, setPage] = useState('dashboard')
  const [profiles, setProfiles] = useState([])
  const [currentProfile, setCurrentProfile] = useState('real')
  const [menuOpen, setMenuOpen] = useState(false)
  const [newProfileName, setNewProfileName] = useState('')
  const [data, setData] = useState({
    accounts: [],
    transactions: [],
    budgets: [],
    categories: []
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadProfiles()
    loadData()
  }, [currentProfile])

  const loadProfiles = async () => {
    try {
      const res = await axios.get('/api/profiles')
      setProfiles(res.data || [])
    } catch (err) {
      console.error('Failed to load profiles:', err)
    }
  }

  const switchProfile = async (profileKey) => {
    try {
      await axios.post(`/api/profiles/${profileKey}`)
      setCurrentProfile(profileKey)
      loadProfiles()
    } catch (err) {
      console.error('Failed to switch profile:', err)
    }
  }

  const createProfile = async () => {
    if (!newProfileName.trim()) return
    try {
      await axios.post('/api/profiles/create', { name: newProfileName })
      setNewProfileName('')
      loadProfiles()
    } catch (err) {
      console.error('Failed to create profile:', err)
    }
  }

  const deleteProfile = async (profileKey) => {
    if (profileKey === currentProfile) {
      alert('Cannot delete the active profile')
      return
    }
    if (window.confirm(`Delete profile "${profiles.find(p => p.key === profileKey)?.name}"?`)) {
      try {
        await axios.delete(`/api/profiles/${profileKey}`)
        loadProfiles()
      } catch (err) {
        console.error('Failed to delete profile:', err)
      }
    }
  }

  const loadData = async () => {
    try {
      const [accounts, transactions] = await Promise.all([
        axios.get('/api/accounts'),
        axios.get('/api/transactions')
      ])
      setData({
        ...data,
        accounts: accounts.data || [],
        transactions: transactions.data || []
      })
    } catch (err) {
      console.error('Failed to load data:', err)
    }
    setLoading(false)
  }

  const pageComponents = {
    dashboard: <Dashboard data={data} />,
    accounts: <Accounts data={data} onUpdate={loadData} />,
    transactions: <Transactions data={data} onUpdate={loadData} />,
    budgets: <Budgets data={data} onUpdate={loadData} />,
    reports: <Reports data={data} />
  }

  return (
    <div className="app">
      <nav className="navbar">
        <button className="menu-btn" onClick={() => setMenuOpen(!menuOpen)}>☰</button>
        <div className="nav-brand">
          <h1>💰 Quicken Finance Pro</h1>
        </div>
        <div className="nav-links">
          {['dashboard', 'accounts', 'transactions', 'budgets', 'reports'].map(p => (
            <button
              key={p}
              className={`nav-btn ${page === p ? 'active' : ''}`}
              onClick={() => setPage(p)}
            >
              {p.charAt(0).toUpperCase() + p.slice(1)}
            </button>
          ))}
        </div>
      </nav>

      {menuOpen && (
        <div className="menu-overlay" onClick={() => setMenuOpen(false)}>
          <div className="menu-panel" onClick={e => e.stopPropagation()}>
            <div className="menu-header">
              <h2>Menu</h2>
              <button className="close-btn" onClick={() => setMenuOpen(false)}>✕</button>
            </div>

            <div className="menu-section">
              <h3>Profiles</h3>
              <div className="profiles-list">
                {profiles.map(profile => (
                  <div key={profile.key} className="profile-item">
                    <button
                      className={`profile-switch ${profile.isActive ? 'active' : ''}`}
                      onClick={() => switchProfile(profile.key)}
                    >
                      {profile.name}
                    </button>
                    {!profile.isActive && profile.key !== 'real' && profile.key !== 'larp' && (
                      <button
                        className="delete-btn"
                        onClick={() => deleteProfile(profile.key)}
                      >
                        Delete
                      </button>
                    )}
                  </div>
                ))}
              </div>

              <div className="create-profile">
                <input
                  type="text"
                  placeholder="New profile name"
                  value={newProfileName}
                  onChange={(e) => setNewProfileName(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && createProfile()}
                />
                <button onClick={createProfile}>+ Create</button>
              </div>
            </div>
          </div>
        </div>
      )}
      
      <main className="container">
        {loading ? <div className="loading">Loading...</div> : pageComponents[page]}
      </main>
    </div>
  )
}

export default App
