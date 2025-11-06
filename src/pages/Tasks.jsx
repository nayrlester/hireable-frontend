import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { taskService } from '../services/task-service'
import './Tasks.css'

export const Tasks = () => {
  const { isTaskCreator, isAdmin } = useAuth()
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    loadTasks()
  }, [])

  const loadTasks = async () => {
    try {
      const response = await taskService.getAll()
      if (response.success) {
        setTasks(response.data || [])
      } else {
        setError(response.message || 'Failed to load tasks')
      }
    } catch (err) {
      setError(err.message || 'Failed to load tasks')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (taskId) => {
    if (!window.confirm('Are you sure you want to delete this task?')) {
      return
    }

    try {
      const response = await taskService.delete(taskId)
      if (response.success) {
        loadTasks()
      }
    } catch (err) {
      setError(err.message || 'Failed to delete task')
    }
  }

  const getStatusClass = (status) => {
    const statusMap = {
      pending: 'status-pending',
      in_progress: 'status-in-progress',
      completed: 'status-completed',
      cancelled: 'status-cancelled'
    }
    return statusMap[status] || ''
  }

  const formatDate = (dateString) => {
    if (!dateString || dateString === null || dateString === 'null') return 'Not set'
    try {
      const date = new Date(dateString)
      if (isNaN(date.getTime())) return 'Not set'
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
    return <div className="loading">Loading tasks...</div>
  }

  return (
    <div className="tasks-page">
      <div className="tasks-header">
        <h1>Tasks</h1>
        {(isTaskCreator() || isAdmin()) && (
          <Link to="/tasks/new" className="btn-primary">
            Create New Task
          </Link>
        )}
      </div>

      {error && <div className="error-message">{error}</div>}

      {tasks.length === 0 ? (
        <div className="empty-state">
          <p>No tasks found.</p>
        </div>
      ) : (
        <div className="tasks-grid">
          {tasks.map((task) => (
            <div key={task.id} className="task-card">
              <div className="task-header">
                <h3>
                  <Link to={`/tasks/${task.id}`}>{task.title}</Link>
                </h3>
                <span className={`status-badge ${getStatusClass(task.status)}`}>
                  {task.status.replace('_', ' ').toUpperCase()}
                </span>
              </div>
              <p className="task-description">{task.description}</p>
              <div className="task-meta">
                <div className="meta-item">
                  <strong>Created by:</strong> {getUserName(task.creator)}
                </div>
                {task.assignee && (
                  <div className="meta-item">
                    <strong>Assigned to:</strong> {getUserName(task.assignee)}
                  </div>
                )}
                <div className="meta-item">
                  <strong>Due date:</strong> {formatDate(task.dueDate || task.due_date)}
                </div>
              </div>
              <div className="task-actions">
                <Link to={`/tasks/${task.id}`} className="btn-link">
                  View Details
                </Link>
                {((isTaskCreator() && (task.createdBy || task.created_by) === task.creator?.id) || isAdmin()) && (
                  <button
                    onClick={() => handleDelete(task.id)}
                    className="btn-danger"
                  >
                    Delete
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

