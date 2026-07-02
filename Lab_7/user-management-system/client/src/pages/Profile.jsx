import React, { useState } from 'react'
import axios from 'axios'

export default function ProfilePage({ user, onUpdate }) {
  const [formData, setFormData] = useState({
    username: user?.username || '',
    email: user?.email || '',
    password: '',
    confirmPassword: ''
  })
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (formData.password && formData.password !== formData.confirmPassword) {
      setError('Passwords do not match')
      return
    }
    
    setLoading(true)
    setError('')
    setMessage('')
    
    try {
      const updateData = {
        username: formData.username,
        email: formData.email
      }
      
      if (formData.password) {
        updateData.password = formData.password
      }
      
      await axios.put(`/api/users/${user.id}`, updateData)
      
      // Update parent component
      onUpdate({
        ...user,
        username: formData.username,
        email: formData.email
      })
      
      setMessage('Profile updated successfully!')
      
      // Clear password fields
      setFormData({
        ...formData,
        password: '',
        confirmPassword: ''
      })
    } catch (err) {
      setError(err.response?.data?.error || 'Update failed')
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteAccount = async () => {
    if (window.confirm('Are you sure you want to delete your account? This cannot be undone.')) {
      try {
        await axios.delete(`/api/users/${user.id}`)
        onUpdate(null) // Log out user
      } catch (err) {
        setError('Failed to delete account')
      }
    }
  }

  if (!user) {
    return <div>Please login to view profile</div>
  }

  return (
    <div style={{ padding: '2rem' }}>
      <h1>Profile Settings</h1>
      
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: '2fr 1fr', 
        gap: '2rem',
        marginTop: '2rem'
      }}>
        {/* Left column - Edit form */}
        <div style={{
          background: 'white',
          borderRadius: '8px',
          padding: '2rem',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
        }}>
          <h2 style={{ marginBottom: '1.5rem' }}>Edit Profile</h2>
          
          {message && (
            <div style={{
              background: '#d1fae5',
              color: '#065f46',
              padding: '0.75rem',
              borderRadius: '4px',
              marginBottom: '1rem'
            }}>
              {message}
            </div>
          )}
          
          {error && (
            <div style={{
              background: '#fee2e2',
              color: '#dc2626',
              padding: '0.75rem',
              borderRadius: '4px',
              marginBottom: '1rem'
            }}>
              {error}
            </div>
          )}
          
          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                Username
              </label>
              <input
                type="text"
                value={formData.username}
                onChange={(e) => setFormData({...formData, username: e.target.value})}
                required
                style={{
                  width: '100%',
                  padding: '0.5rem',
                  border: '1px solid #d1d5db',
                  borderRadius: '4px'
                }}
              />
            </div>
            
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                Email
              </label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                required
                style={{
                  width: '100%',
                  padding: '0.5rem',
                  border: '1px solid #d1d5db',
                  borderRadius: '4px'
                }}
              />
            </div>
            
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                New Password (optional)
              </label>
              <input
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({...formData, password: e.target.value})}
                style={{
                  width: '100%',
                  padding: '0.5rem',
                  border: '1px solid #d1d5db',
                  borderRadius: '4px'
                }}
                placeholder="Leave blank to keep current password"
              />
            </div>
            
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                Confirm New Password
              </label>
              <input
                type="password"
                value={formData.confirmPassword}
                onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}
                style={{
                  width: '100%',
                  padding: '0.5rem',
                  border: '1px solid #d1d5db',
                  borderRadius: '4px'
                }}
                placeholder="Leave blank to keep current password"
              />
            </div>
            
            <button
              type="submit"
              disabled={loading}
              style={{
                background: '#3b82f6',
                color: 'white',
                border: 'none',
                padding: '0.75rem 1.5rem',
                borderRadius: '4px',
                cursor: 'pointer',
                fontWeight: '500'
              }}
            >
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>
        
        {/* Right column - Account info */}
        <div>
          <div style={{
            background: 'white',
            borderRadius: '8px',
            padding: '1.5rem',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            marginBottom: '1rem'
          }}>
            <h3 style={{ marginBottom: '1rem' }}>Account Information</h3>
            <div style={{ marginBottom: '1rem' }}>
              <p style={{ fontSize: '0.875rem', color: '#6b7280' }}>User ID</p>
              <p style={{ fontWeight: '500' }}>{user.id}</p>
            </div>
            <div style={{ marginBottom: '1rem' }}>
              <p style={{ fontSize: '0.875rem', color: '#6b7280' }}>Role</p>
              <p style={{ fontWeight: '500' }}>
                {user.isAdmin ? 'Administrator' : 'Regular User'}
              </p>
            </div>
            <div>
              <p style={{ fontSize: '0.875rem', color: '#6b7280' }}>Joined</p>
              <p style={{ fontWeight: '500' }}>
                {new Date().toLocaleDateString()}
              </p>
            </div>
          </div>
          
          <div style={{
            background: '#fef2f2',
            borderRadius: '8px',
            padding: '1.5rem',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            border: '1px solid #fecaca'
          }}>
            <h3 style={{ marginBottom: '1rem', color: '#dc2626' }}>Danger Zone</h3>
            <p style={{ color: '#991b1b', marginBottom: '1rem' }}>
              Deleting your account will remove all your data permanently.
            </p>
            <button
              onClick={handleDeleteAccount}
              style={{
                background: '#ef4444',
                color: 'white',
                border: 'none',
                padding: '0.75rem 1.5rem',
                borderRadius: '4px',
                cursor: 'pointer',
                fontWeight: '500',
                width: '100%'
              }}
            >
              Delete Account
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
