import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { taskService } from '../services/task-service'
import './TaskDetail.css'

export const TaskDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user, isAdmin, isTaskCreator } = useAuth()
  const [task, setTask] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [completing, setCompleting] = useState(false)

  useEffect(() => {
    loadTask()
  }, [id])

  const loadTask = async () => {
    try {
      const response = await taskService.getById(id)
      if (response.success) {
        setTask(response.data)
      } else {
        setError(response.message || 'Failed to load task')
      }
    } catch (err) {
      setError(err.message || 'Failed to load task')
    } finally {
      setLoading(false)
    }
  }

  const handleComplete = async () => {
    if (!window.confirm('Mark this task as completed?')) {
      return
    }

    setCompleting(true)
    try {
      const response = await taskService.complete(id)
      if (response.success) {
        loadTask()
      } else {
        setError(response.message || 'Failed to complete task')
      }
    } catch (err) {
      setError(err.message || 'Failed to complete task')
    } finally {
      setCompleting(false)
    }
  }

  const canComplete = () => {
    if (!task || !user) return false
    const assignedTo = task.assignedTo || task.assigned_to
    const createdBy = task.createdBy || task.created_by
    return assignedTo === user.id || isAdmin() || (isTaskCreator() && createdBy === user.id)
  }

  const formatDate = (dateString, includeTime = false) => {
    if (!dateString || dateString === null || dateString === 'null') return 'Not set'
    try {
      const date = new Date(dateString)
      if (isNaN(date.getTime())) return 'Not set'
      if (includeTime) {
        return date.toLocaleString('en-US', {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        })
      }
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })
    } catch (error) {
      return 'Not set'
    }
  }

  const getUserName = (user) => {
    if (!user) return 'Unknown'
    return user.fullName || user.full_name || user.name || 'Unknown'
  }

  if (loading) {
    return <div className="loading">Loading task...</div>
  }

  if (error && !task) {
    return (
      <div className="error-container">
        <div className="error-message">{error}</div>
        <button onClick={() => navigate('/tasks')} className="btn-secondary">
          Back to Tasks
        </button>
      </div>
    )
  }

  if (!task) {
    return <div className="loading">Task not found</div>
  }

  return (
    <div className="task-detail-page">
      <div className="task-detail-header">
        <button onClick={() => navigate('/tasks')} className="btn-back">
          ← Back to Tasks
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="task-detail-card">
        <div className="task-detail-title">
          <h1>{task.title}</h1>
          <span className={`status-badge status-${task.status.replace('_', '-')}`}>
            {task.status.replace('_', ' ').toUpperCase()}
          </span>
        </div>

        <div className="task-detail-section">
          <h2>Description</h2>
          <p>{task.description}</p>
        </div>

        <div className="task-detail-meta">
          <div className="meta-row">
            <strong>Created by:</strong>
            <span>{getUserName(task.creator)}</span>
          </div>
          {task.assignee && (
            <div className="meta-row">
              <strong>Assigned to:</strong>
              <span>{getUserName(task.assignee)}</span>
            </div>
          )}
          <div className="meta-row">
            <strong>Status:</strong>
            <span>{task.status.replace('_', ' ').toUpperCase()}</span>
          </div>
          <div className="meta-row">
            <strong>Due date:</strong>
            <span>{formatDate(task.dueDate || task.due_date, false)}</span>
          </div>
          <div className="meta-row">
            <strong>Created at:</strong>
            <span>{formatDate(task.createdAt || task.created_at, true)}</span>
          </div>
        </div>

        <div className="task-actions">
          {canComplete() && task.status !== 'completed' && (
            <button
              onClick={handleComplete}
              className="btn-success"
              disabled={completing}
            >
              {completing ? 'Completing...' : 'Mark as Completed'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

