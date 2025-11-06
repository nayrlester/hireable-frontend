import { useEffect, useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { userService } from '../services/user-service'
import './Users.css'

export const Users = () => {
  const { isAdmin, user: currentUser } = useAuth()
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editingUser, setEditingUser] = useState(null)
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    roleSlug: 'task-taker',
  })
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!isAdmin()) {
      return
    }
    loadUsers()
  }, [isAdmin])

  const loadUsers = async () => {
    try {
      setError('')
      const response = await userService.getAll()
      if (response.success) {
        setUsers(response.data || [])
      } else {
        setError(response.message || 'Failed to load users')
      }
    } catch (err) {
      setError(err.message || 'Failed to load users')
    } finally {
      setLoading(false)
    }
  }

  const handleOpenCreate = () => {
    setEditingUser(null)
    setFormData({
      fullName: '',
      email: '',
      password: '',
      roleSlug: 'task-taker',
    })
    setError('')
    setSuccess('')
    setShowModal(true)
  }

  const handleOpenEdit = (user) => {
    setEditingUser(user)
    setFormData({
      fullName: user.fullName || user.full_name || '',
      email: user.email || '',
      password: '',
      roleSlug: user.role?.slug || 'task-taker',
    })
    setError('')
    setSuccess('')
    setShowModal(true)
  }

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A'
    try {
      const date = new Date(dateString)
      if (isNaN(date.getTime())) return 'Invalid Date'
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })
    } catch (error) {
      return 'Invalid Date'
    }
  }

  const handleCloseModal = () => {
    setShowModal(false)
    setEditingUser(null)
    setFormData({
      fullName: '',
      email: '',
      password: '',
      roleSlug: 'task-taker',
    })
    setError('')
    setSuccess('')
  }

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setSubmitting(true)

    try {
      const userData = { ...formData }
      if (editingUser && !userData.password) {
        delete userData.password
      }

      let response
      if (editingUser) {
        response = await userService.update(editingUser.id, userData)
      } else {
        if (!userData.password) {
          setError('Password is required for new users')
          setSubmitting(false)
          return
        }
        response = await userService.create(userData)
      }

      if (response.success) {
        setSuccess(editingUser ? 'User updated successfully' : 'User created successfully')
        handleCloseModal()
        await loadUsers()
      } else {
        setError(response.message || 'Operation failed')
      }
    } catch (err) {
      setError(err.message || 'Operation failed')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
      return
    }

    try {
      setError('')
      const response = await userService.delete(userId)
      if (response.success) {
        setSuccess('User deleted successfully')
        await loadUsers()
      } else {
        setError(response.message || 'Failed to delete user')
      }
    } catch (err) {
      setError(err.message || 'Failed to delete user')
    }
  }

  if (!isAdmin()) {
    return (
      <div className="access-denied">
        <h2>Access Denied</h2>
        <p>Only administrators can view this page.</p>
      </div>
    )
  }

  if (loading) {
    return <div className="loading">Loading users...</div>
  }

  return (
    <div className="users-page">
      <div className="users-header">
        <h1>Users Management</h1>
        <button onClick={handleOpenCreate} className="btn-primary">
          + Create User
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success}</div>}

      {users.length === 0 ? (
        <div className="empty-state">
          <p>No users found.</p>
        </div>
      ) : (
        <div className="users-table-container">
          <table className="users-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Created At</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id}>
                  <td>{user.id}</td>
                  <td>{user.fullName || user.full_name || 'N/A'}</td>
                  <td>{user.email}</td>
                  <td>
                    <span className={`role-badge role-${user.role?.slug?.replace('_', '-')}`}>
                      {user.role?.name || 'No Role'}
                    </span>
                  </td>
                  <td>{formatDate(user.createdAt || user.created_at)}</td>
                  <td>
                    <div className="action-buttons">
                      <button
                        onClick={() => handleOpenEdit(user)}
                        className="btn-edit"
                        title="Edit user"
                      >
                        Edit
                      </button>
                      {currentUser?.id !== user.id && (
                        <button
                          onClick={() => handleDelete(user.id)}
                          className="btn-delete"
                          title="Delete user"
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={handleCloseModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingUser ? 'Edit User' : 'Create New User'}</h2>
              <button className="modal-close" onClick={handleCloseModal}>
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit} className="user-form">
              <div className="form-group">
                <label htmlFor="fullName">
                  Full Name <span className="required">*</span>
                </label>
                <input
                  type="text"
                  id="fullName"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  required
                  disabled={submitting}
                />
              </div>

              <div className="form-group">
                <label htmlFor="email">
                  Email <span className="required">*</span>
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  disabled={submitting || !!editingUser}
                />
              </div>

              <div className="form-group">
                <label htmlFor="password">
                  Password {!editingUser && <span className="required">*</span>}
                  {editingUser && <span className="optional">(leave blank to keep current)</span>}
                </label>
                <input
                  type="password"
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  required={!editingUser}
                  disabled={submitting}
                  minLength={6}
                />
              </div>

              <div className="form-group">
                <label htmlFor="roleSlug">
                  Role <span className="required">*</span>
                </label>
                <select
                  id="roleSlug"
                  name="roleSlug"
                  value={formData.roleSlug}
                  onChange={handleChange}
                  required
                  disabled={submitting}
                >
                  <option value="admin">Admin</option>
                  <option value="task-creator">Task Creator</option>
                  <option value="task-taker">Task Taker</option>
                </select>
              </div>

              {error && <div className="error-message">{error}</div>}

              <div className="form-actions">
                <button type="button" onClick={handleCloseModal} className="btn-secondary" disabled={submitting}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary" disabled={submitting}>
                  {submitting ? 'Saving...' : editingUser ? 'Update User' : 'Create User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

