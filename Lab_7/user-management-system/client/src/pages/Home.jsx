import React from 'react'

export default function HomePage({ user, setPage }) {
  return (
    <div style={{ padding: '2rem' }}>
      <h1>Welcome to Course Management System</h1>
      
      {user ? (
        <div style={{ marginTop: '2rem' }}>
          <h3>Hello, {user.username}!</h3>
          <p>You are logged in as {user.isAdmin ? 'an Administrator' : 'a regular user'}.</p>
          
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', 
            gap: '1rem', 
            marginTop: '2rem' 
          }}>
            <div style={{
              background: 'white',
              padding: '1.5rem',
              borderRadius: '8px',
              boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
            }}>
              <h4>Courses Management</h4>
              <p>View and manage available courses</p>
              <button 
                onClick={() => setPage('courses')}
                style={{
                  background: '#3b82f6',
                  color: 'white',
                  border: 'none',
                  padding: '0.5rem 1rem',
                  borderRadius: '4px',
                  marginTop: '1rem',
                  cursor: 'pointer'
                }}
              >
                Go to Courses
              </button>
            </div>
            
            <div style={{
              background: 'white',
              padding: '1.5rem',
              borderRadius: '8px',
              boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
            }}>
              <h4>Your Profile</h4>
              <p>Update your account information</p>
              <button 
                onClick={() => setPage('profile')}
                style={{
                  background: '#3b82f6',
                  color: 'white',
                  border: 'none',
                  padding: '0.5rem 1rem',
                  borderRadius: '4px',
                  marginTop: '1rem',
                  cursor: 'pointer'
                }}
              >
                Edit Profile
              </button>
            </div>
            
            {user.isAdmin && (
              <div style={{
                background: 'white',
                padding: '1.5rem',
                borderRadius: '8px',
                boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
              }}>
                <h4>Admin Panel</h4>
                <p>Manage all users and system settings</p>
                <button 
                  onClick={() => setPage('admin')}
                  style={{
                    background: '#ef4444',
                    color: 'white',
                    border: 'none',
                    padding: '0.5rem 1rem',
                    borderRadius: '4px',
                    marginTop: '1rem',
                    cursor: 'pointer'
                  }}
                >
                  Admin Dashboard
                </button>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div style={{ marginTop: '2rem' }}>
          <h3>Please login or register to access the system</h3>
          <p>Features include:</p>
          <ul style={{ marginLeft: '1.5rem', marginTop: '1rem' }}>
            <li>Course management</li>
            <li>User profile management</li>
            <li>Admin user management</li>
            <li>Secure authentication</li>
          </ul>
        </div>
      )}
    </div>
  )
}
