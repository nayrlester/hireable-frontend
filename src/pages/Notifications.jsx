import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { notificationService } from '../services/notification-service'
import { userService } from '../services/user-service'
import './Notifications.css'

export const Notifications = () => {
  const { isAdmin } = useAuth()
  const [formData, setFormData] = useState({
    subject: 'Team Update: Task Management Platform',
    message: 'The Task Management Platform has been updated with new features including role-based access control. Please review the changes.',
    recipient_emails: []
  })
  const [allUsers, setAllUsers] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    if (!isAdmin()) {
      return
    }
    loadUsers()
  }, [isAdmin])

  const loadUsers = async () => {
    try {
      const response = await userService.getAll()
      if (response.success) {
        setAllUsers(response.data || [])
      }
    } catch (err) {
      console.error('Error loading users:', err)
    }
  }

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleCheckboxChange = (email) => {
    setFormData(prev => {
      const emails = prev.recipient_emails || []
      if (emails.includes(email)) {
        return {
          ...prev,
          recipient_emails: emails.filter(e => e !== email)
        }
      } else {
        return {
          ...prev,
          recipient_emails: [...emails, email]
        }
      }
    })
  }

  const handleSelectAll = () => {
    if (formData.recipient_emails.length === allUsers.length) {
      setFormData(prev => ({ ...prev, recipient_emails: [] }))
    } else {
      setFormData(prev => ({
        ...prev,
        recipient_emails: allUsers.map(u => u.email)
      }))
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)

    if (!formData.recipient_emails || formData.recipient_emails.length === 0) {
      setError('Please select at least one recipient')
      setLoading(false)
      return
    }

    try {
      const response = await notificationService.notifyTeamUpdate(
        formData.subject,
        formData.message,
        formData.recipient_emails
      )
      if (response.success) {
        setSuccess('Team notifications sent successfully!')
        setFormData({
          subject: 'Team Update: Task Management Platform',
          message: 'The Task Management Platform has been updated with new features including role-based access control. Please review the changes.',
          recipient_emails: []
        })
      }
    } catch (err) {
      setError(err.message || 'Failed to send notifications')
    } finally {
      setLoading(false)
    }
  }

  if (!isAdmin()) {
    return (
      <div className="access-denied">
        <h2>Access Denied</h2>
        <p>Only administrators can send team notifications.</p>
      </div>
    )
  }

  return (
    <div className="notifications-page">
      <h1>Send Team Notification</h1>
      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success}</div>}

      <form onSubmit={handleSubmit} className="notification-form">
        <div className="form-group">
          <label htmlFor="subject">Subject *</label>
          <input
            type="text"
            id="subject"
            name="subject"
            value={formData.subject}
            onChange={handleChange}
            required
            disabled={loading}
          />
        </div>

        <div className="form-group">
          <label htmlFor="message">Message *</label>
          <textarea
            id="message"
            name="message"
            value={formData.message}
            onChange={handleChange}
            required
            rows={6}
            disabled={loading}
          />
        </div>

        <div className="form-group">
          <div className="recipients-header">
            <label>Recipients *</label>
            <button
              type="button"
              onClick={handleSelectAll}
              className="btn-select-all"
            >
              {formData.recipient_emails.length === allUsers.length
                ? 'Deselect All'
                : 'Select All'}
            </button>
          </div>
          <div className="recipients-list">
            {allUsers.map((user) => (
              <label key={user.id} className="recipient-checkbox">
                <input
                  type="checkbox"
                  checked={formData.recipient_emails.includes(user.email)}
                  onChange={() => handleCheckboxChange(user.email)}
                  disabled={loading}
                />
                <span>
                  {user.name} ({user.email}) - {user.role?.name}
                </span>
              </label>
            ))}
          </div>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Sending...' : 'Send Notifications'}
          </button>
        </div>
      </form>
    </div>
  )
}

