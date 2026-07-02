import React, { useState } from 'react'

export default function CoursesPage({ user }) {
  const [courses, setCourses] = useState([
    { id: 1, name: 'React', category: 'Front-end', professor: 'Diego Fernandes', active: true },
    { id: 2, name: 'Java', category: 'Back-end', professor: 'Danielle Leão', active: true },
    { id: 3, name: 'Go', category: 'Back-end', professor: 'Sem professor', active: false }
  ])
  
  const [showNewCourse, setShowNewCourse] = useState(false)
  const [editingCourse, setEditingCourse] = useState(null)
  const [courseForm, setCourseForm] = useState({ 
    name: '', 
    category: '', 
    professor: '', 
    active: true 
  })

  const handleAddCourse = () => {
    if (courseForm.name && courseForm.category) {
      if (editingCourse) {
        // Update existing course
        setCourses(courses.map(c => 
          c.id === editingCourse.id ? { ...courseForm, id: editingCourse.id } : c
        ))
        setEditingCourse(null)
      } else {
        // Add new course
        setCourses([...courses, { 
          ...courseForm, 
          id: courses.length + 1 
        }])
      }
      setCourseForm({ name: '', category: '', professor: '', active: true })
      setShowNewCourse(false)
    }
  }

  const handleEditCourse = (course) => {
    setEditingCourse(course)
    setCourseForm(course)
    setShowNewCourse(true)
  }

  const deleteCourse = (id) => {
    setCourses(courses.filter(course => course.id !== id))
  }

  return (
    <div style={{ padding: '2rem' }}>
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        marginBottom: '2rem'
      }}>
        <h1>Courses Management</h1>
        {/* Only show "New Course" button for admin */}
        {user?.isAdmin && (
          <button 
            onClick={() => {
              setEditingCourse(null)
              setCourseForm({ name: '', category: '', professor: '', active: true })
              setShowNewCourse(true)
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
            + New Course
          </button>
        )}
      </div>

      {/* Only show form for admin */}
      {showNewCourse && user?.isAdmin && (
        <div style={{
          background: '#f8fafc',
          padding: '1.5rem',
          borderRadius: '8px',
          marginBottom: '2rem',
          border: '1px solid #e5e7eb'
        }}>
          <h3 style={{ marginBottom: '1rem' }}>
            {editingCourse ? 'Edit Course' : 'Add New Course'}
          </h3>
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(2, 1fr)', 
            gap: '1rem',
            marginBottom: '1rem'
          }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                Course Name
              </label>
              <input
                type="text"
                value={courseForm.name}
                onChange={(e) => setCourseForm({...courseForm, name: e.target.value})}
                style={{
                  width: '100%',
                  padding: '0.5rem',
                  border: '1px solid #d1d5db',
                  borderRadius: '4px'
                }}
                placeholder="React, Java, Go..."
              />
            </div>
            
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                Category
              </label>
              <input
                type="text"
                value={courseForm.category}
                onChange={(e) => setCourseForm({...courseForm, category: e.target.value})}
                style={{
                  width: '100%',
                  padding: '0.5rem',
                  border: '1px solid #d1d5db',
                  borderRadius: '4px'
                }}
                placeholder="Front-end, Back-end..."
              />
            </div>
            
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                Professor
              </label>
              <input
                type="text"
                value={courseForm.professor}
                onChange={(e) => setCourseForm({...courseForm, professor: e.target.value})}
                style={{
                  width: '100%',
                  padding: '0.5rem',
                  border: '1px solid #d1d5db',
                  borderRadius: '4px'
                }}
                placeholder="Professor name"
              />
            </div>
            
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                Status
              </label>
              <select
                value={courseForm.active}
                onChange={(e) => setCourseForm({...courseForm, active: e.target.value === 'true'})}
                style={{
                  width: '100%',
                  padding: '0.5rem',
                  border: '1px solid #d1d5db',
                  borderRadius: '4px'
                }}
              >
                <option value={true}>Active</option>
                <option value={false}>Inactive</option>
              </select>
            </div>
          </div>
          
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button 
              onClick={handleAddCourse}
              style={{
                background: '#3b82f6',
                color: 'white',
                border: 'none',
                padding: '0.5rem 1rem',
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              {editingCourse ? 'Update Course' : 'Add Course'}
            </button>
            <button 
              onClick={() => {
                setShowNewCourse(false)
                setEditingCourse(null)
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
              <th style={{ 
                padding: '1rem', 
                textAlign: 'left', 
                borderBottom: '1px solid #e5e7eb',
                fontWeight: '600'
              }}>
                Course
              </th>
              <th style={{ 
                padding: '1rem', 
                textAlign: 'left', 
                borderBottom: '1px solid #e5e7eb',
                fontWeight: '600'
              }}>
                Category
              </th>
              <th style={{ 
                padding: '1rem', 
                textAlign: 'left', 
                borderBottom: '1px solid #e5e7eb',
                fontWeight: '600'
              }}>
                Professor
              </th>
              <th style={{ 
                padding: '1rem', 
                textAlign: 'left', 
                borderBottom: '1px solid #e5e7eb',
                fontWeight: '600'
              }}>
                Status
              </th>
              {/* Only show Actions column for admin */}
              {user?.isAdmin && (
                <th style={{ 
                  padding: '1rem', 
                  textAlign: 'left', 
                  borderBottom: '1px solid #e5e7eb',
                  fontWeight: '600'
                }}>
                  Actions
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {courses.map(course => (
              <tr key={course.id} style={{ borderBottom: '1px solid #e5e7eb' }}>
                <td style={{ padding: '1rem' }}>
                  <strong>{course.name}</strong>
                </td>
                <td style={{ padding: '1rem' }}>{course.category}</td>
                <td style={{ padding: '1rem' }}>{course.professor}</td>
                <td style={{ padding: '1rem' }}>
                  <span style={{
                    padding: '0.25rem 0.75rem',
                    borderRadius: '9999px',
                    fontSize: '0.875rem',
                    fontWeight: '500',
                    background: course.active ? '#d1fae5' : '#fee2e2',
                    color: course.active ? '#065f46' : '#991b1b'
                  }}>
                    {course.active ? 'Active' : 'Inactive'}
                  </span>
                </td>
                {/* Only show action buttons for admin */}
                {user?.isAdmin && (
                  <td style={{ padding: '1rem' }}>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button 
                        onClick={() => handleEditCourse(course)}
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
                        onClick={() => deleteCourse(course.id)}
                        style={{
                          background: '#ef4444',
                          color: 'white',
                          border: 'none',
                          padding: '0.25rem 0.75rem',
                          borderRadius: '4px',
                          cursor: 'pointer',
                          fontSize: '0.875rem'
                        }}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
