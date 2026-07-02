import React, { useState, useEffect } from 'react'
import axios from 'axios'

// Set up axios
axios.defaults.baseURL = 'http://localhost:3000'
axios.defaults.withCredentials = true

function App() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState('home')

  useEffect(() => {
    checkAuth()
  }, [])

  const checkAuth = async () => {
    try {
      const res = await axios.get('/api/auth/me')
      setUser(res.data.user)
    } catch (err) {
      setUser(null)
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = async () => {
    try {
      await axios.post('/api/auth/logout')
      setUser(null)
      setPage('home')
    } catch (err) {
      console.error('Logout error:', err)
    }
  }

  if (loading) {
    return <div style={{ padding: '20px' }}>Loading...</div>
  }

  // Navigation Component
  const Navbar = () => (
    <nav style={{
      background: '#2563eb',
      color: 'white',
      padding: '1rem',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <h2 style={{ margin: 0 }}>Course Manager</h2>
        <button 
          onClick={() => setPage('home')}
          style={{ background: 'transparent', border: 'none', color: 'white', cursor: 'pointer' }}
        >
          Home
        </button>
        {user && (
          <>
            <button 
              onClick={() => setPage('courses')}
              style={{ background: 'transparent', border: 'none', color: 'white', cursor: 'pointer' }}
            >
              Courses
            </button>
            <button 
              onClick={() => setPage('profile')}
              style={{ background: 'transparent', border: 'none', color: 'white', cursor: 'pointer' }}
            >
              Profile
            </button>
            {user.isAdmin && (
              <button 
                onClick={() => setPage('admin')}
                style={{ background: 'transparent', border: 'none', color: 'white', cursor: 'pointer' }}
              >
                Admin
              </button>
            )}
          </>
        )}
      </div>
      
      <div>
        {user ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <span>Welcome, {user.username}</span>
            <button 
              onClick={handleLogout}
              style={{
                background: '#ef4444',
                color: 'white',
                border: 'none',
                padding: '0.5rem 1rem',
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              Logout
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button 
              onClick={() => setPage('login')}
              style={{
                background: 'transparent',
                color: 'white',
                border: '1px solid white',
                padding: '0.5rem 1rem',
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              Login
            </button>
            <button 
              onClick={() => setPage('register')}
              style={{
                background: 'white',
                color: '#2563eb',
                border: 'none',
                padding: '0.5rem 1rem',
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              Register
            </button>
          </div>
        )}
      </div>
    </nav>
  )

  // Login Page
  if (page === 'login') {
    return (
      <div>
        <Navbar />
        <LoginPage onLogin={(userData) => {
          setUser(userData)
          setPage('home')
        }} />
      </div>
    )
  }

  // Register Page
  if (page === 'register') {
    return (
      <div>
        <Navbar />
        <RegisterPage onRegister={(userData) => {
          setUser(userData)
          setPage('home')
        }} />
      </div>
    )
  }

  // Home Page
  if (page === 'home') {
    return (
      <div>
        <Navbar />
        <HomePage user={user} setPage={setPage} />
      </div>
    )
  }

  // Courses Page
  if (page === 'courses') {
    return (
      <div>
        <Navbar />
        <CoursesPage user={user} />
      </div>
    )
  }

  // Profile Page
  if (page === 'profile') {
    return (
      <div>
        <Navbar />
        <ProfilePage user={user} onUpdate={setUser} />
      </div>
    )
  }

  // Admin Page
  if (page === 'admin') {
    return (
      <div>
        <Navbar />
        <AdminPage user={user} />
      </div>
    )
  }

  // Default to home
  return (
    <div>
      <Navbar />
      <HomePage user={user} />
    </div>
  )
}

// Import all page components
import LoginPage from './pages/Login'
import RegisterPage from './pages/Register'
import HomePage from './pages/Home'
import CoursesPage from './pages/Courses'
import ProfilePage from './pages/Profile'
import AdminPage from './pages/Admin'

export default App
