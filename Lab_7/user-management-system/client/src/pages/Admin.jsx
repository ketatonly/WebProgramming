import React, { useState, useEffect } from 'react'
import axios from 'axios'

export default function AdminPage({ user }) {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editingUser, setEditingUser] = useState(null)
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    isAdmin: false
  })

  useEffect(() => {
    if (user?.isAdmin) {
      loadUsers()
    }
  }, [user])

  const loadUsers = async () => {
    try {
      const res = await axios.get('/api/users')
      setUsers(res.data)
    } catch (err) {
      setError('Failed to load users')
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteUser = async (userId) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        await axios.delete(`/api/users/${userId}`)
        loadUsers() // Reload users
      } catch (err) {
        setError('Failed to delete user')
      }
    }
  }

  // This function is called when Edit button is clicked
  const handleEditClick = (userItem) => {
    console.log('Editing user:', userItem)
    setEditingUser(userItem)
    setFormData({
      username: userItem.username,
      email: userItem.email,
      password: '', // Start with empty password field
      isAdmin: userItem.is_admin === 1
    })
    setShowForm(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    
    try {
      if (editingUser) {
        // Update existing user
        const updateData = {
          username: formData.username,
          email: formData.email
        }
        
        // Only include password if provided
        if (formData.password.trim() !== '') {
          updateData.password = formData.password
        }
        
        console.log('Sending update for user ID:', editingUser.id, 'Data:', updateData)
        
        await axios.put(`/api/users/${editingUser.id}`, updateData)
        alert('User updated successfully!')
        
        setEditingUser(null)
      } else {
        // Create new user
        const createData = {
          username: formData.username,
          email: formData.email,
          password: formData.password,
          isAdmin: formData.isAdmin
        }
        
        await axios.post('/api/users', createData)
        alert('User created successfully!')
      }
      
      // Reset and reload
      setShowForm(false)
      setFormData({ username: '', email: '', password: '', isAdmin: false })
      loadUsers()
      
    } catch (err) {
      console.error('Error details:', err)
      setError(err.response?.data?.error || 'Operation failed. Check console.')
    }
  }

  if (!user?.isAdmin) {
    return (
      <div style={{ padding: '2rem' }}>
        <h1>Access Denied</h1>
        <p>Administrator privileges required.</p>
      </div>
    )
  }

  return (
    <div style={{ padding: '2rem' }}>
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        marginBottom: '2rem'
      }}>
        <h1>Admin Dashboard</h1>
        <button 
          onClick={() => {
            setEditingUser(null)
            setFormData({ username: '', email: '', password: '', isAdmin: false })
            setShowForm(true)
          }}
          style={{
            background: '#10b981',
            color: 'white',
            border: 'none',
            padding: '0.75rem 1.5rem',
            borderRadius: '4px',
            cursor: 'pointer',
            fontWeight: '500'
          }}
        >
          + Add User
        </button>
      </div>

      {error && (
        <div style={{
          background: '#fee2e2',
          color: '#dc2626',
          padding: '0.75rem',
          borderRadius: '4px',
          marginBottom: '1rem'
        }}>
          <strong>Error:</strong> {error}
        </div>
      )}

      {showForm && (
        <div style={{
          background: '#f8fafc',
          padding: '1.5rem',
          borderRadius: '8px',
          marginBottom: '2rem',
          border: '1px solid #e5e7eb'
        }}>
          <h3 style={{ marginBottom: '1rem' }}>
            {editingUser ? `Edit User (ID: ${editingUser.id})` : 'Create New User'}
          </h3>
          <form onSubmit={handleSubmit}>
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(2, 1fr)', 
              gap: '1rem',
              marginBottom: '1rem'
            }}>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                  Username *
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
              
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                  Email *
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
              
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                  {editingUser ? 'New Password (leave blank to keep current)' : 'Password *'}
                </label>
                <input
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({...formData, password: e.target.value})}
                  required={!editingUser}
                  style={{
                    width: '100%',
                    padding: '0.5rem',
                    border: '1px solid #d1d5db',
                    borderRadius: '4px'
                  }}
                />
              </div>
              
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                  Role
                </label>
                <select
                  value={formData.isAdmin}
                  onChange={(e) => setFormData({...formData, isAdmin: e.target.value === 'true'})}
                  style={{
                    width: '100%',
                    padding: '0.5rem',
                    border: '1px solid #d1d5db',
                    borderRadius: '4px'
                  }}
                >
                  <option value={false}>Regular User</option>
                  <option value={true}>Administrator</option>
                </select>
              </div>
            </div>
            
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                type="submit"
                style={{
                  background: '#3b82f6',
                  color: 'white',
                  border: 'none',
                  padding: '0.5rem 1rem',
                  borderRadius: '4px',
                  cursor: 'pointer'
                }}
              >
                {editingUser ? 'Update User' : 'Create User'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowForm(false)
                  setEditingUser(null)
                }}
                style={{
                  background: '#6b7280',
                  color: 'white',
                  border: 'none',
                  padding: '0.5rem 1rem',
                  borderRadius: '4px',
                  cursor: 'pointer'
                }}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div style={{
        background: 'white',
        borderRadius: '8px',
        overflow: 'hidden',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
      }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#f3f4f6' }}>
              <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600' }}>ID</th>
              <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600' }}>Username</th>
              <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600' }}>Email</th>
              <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600' }}>Role</th>
              <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600' }}>Joined</th>
              <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="6" style={{ padding: '2rem', textAlign: 'center' }}>
                  Loading users...
                </td>
              </tr>
            ) : (
              users.map(userItem => (
                <tr key={userItem.id} style={{ borderBottom: '1px solid #e5e7eb' }}>
                  <td style={{ padding: '1rem' }}>{userItem.id}</td>
                  <td style={{ padding: '1rem' }}>
                    {userItem.username}
                    {userItem.id === user.id && ' (You)'}
                  </td>
                  <td style={{ padding: '1rem' }}>{userItem.email}</td>
                  <td style={{ padding: '1rem' }}>
                    <span style={{
                      padding: '0.25rem 0.75rem',
                      borderRadius: '9999px',
                      fontSize: '0.875rem',
                      fontWeight: '500',
                      background: userItem.is_admin ? '#dbeafe' : '#e5e7eb',
                      color: userItem.is_admin ? '#1e40af' : '#374151'
                    }}>
                      {userItem.is_admin ? 'Admin' : 'User'}
                    </span>
                  </td>
                  <td style={{ padding: '1rem' }}>
                    {new Date(userItem.created_at).toLocaleDateString()}
                  </td>
                  <td style={{ padding: '1rem' }}>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button 
                        onClick={() => handleEditClick(userItem)}
                        style={{
                          background: '#3b82f6',
                          color: 'white',
                          border: 'none',
                          padding: '0.25rem 0.75rem',
                          borderRadius: '4px',
                          cursor: 'pointer',
                          fontSize: '0.875rem'
                        }}
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDeleteUser(userItem.id)}
                        disabled={userItem.id === user.id}
                        style={{
                          background: userItem.id === user.id ? '#9ca3af' : '#ef4444',
                          color: 'white',
                          border: 'none',
                          padding: '0.25rem 0.75rem',
                          borderRadius: '4px',
                          cursor: userItem.id === user.id ? 'not-allowed' : 'pointer',
                          fontSize: '0.875rem'
                        }}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
