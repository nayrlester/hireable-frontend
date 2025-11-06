import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { taskService } from '../services/task-service'
import { userService } from '../services/user-service'
import './CreateTask.css'

export const CreateTask = () => {
  const { isTaskCreator, isAdmin } = useAuth()
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    assigned_to: '',
    due_date: ''
  })
  const [taskTakers, setTaskTakers] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!isTaskCreator() && !isAdmin()) {
      navigate('/tasks')
      return
    }
    loadTaskTakers()
  }, [isTaskCreator, isAdmin, navigate])

  const loadTaskTakers = async () => {
    try {
      const takers = await userService.getTaskTakers()
      setTaskTakers(takers || [])
    } catch (err) {
      // Task takers are optional for task creation, but log for debugging
      setTaskTakers([])
    }
  }

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const taskData = {
        title: formData.title,
        description: formData.description,
        assignedTo: formData.assigned_to || null,
        dueDate: formData.due_date || null,
      }
      const response = await taskService.create(taskData)
      if (response.success) {
        navigate('/tasks')
      } else {
        setError(response.message || 'Failed to create task')
      }
    } catch (err) {
      setError(err.message || 'Failed to create task')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="create-task-page">
      <h1>Create New Task</h1>
      {error && <div className="error-message">{error}</div>}
      <form onSubmit={handleSubmit} className="task-form">
        <div className="form-group">
          <label htmlFor="title">Title *</label>
          <input
            type="text"
            id="title"
            name="title"
            value={formData.title}
            onChange={handleChange}
            required
            disabled={loading}
          />
        </div>
        <div className="form-group">
          <label htmlFor="description">Description *</label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            required
            rows={5}
            disabled={loading}
          />
        </div>
        <div className="form-group">
          <label htmlFor="assigned_to">Assign To</label>
          <select
            id="assigned_to"
            name="assigned_to"
            value={formData.assigned_to}
            onChange={handleChange}
            disabled={loading}
          >
            <option value="">Select a task taker (optional)</option>
            {taskTakers.map((taker) => (
              <option key={taker.id} value={taker.id}>
                {taker.fullName || taker.full_name || taker.name || 'Unknown'} ({taker.email})
              </option>
            ))}
          </select>
        </div>
        <div className="form-group">
          <label htmlFor="due_date">Due Date</label>
          <input
            type="datetime-local"
            id="due_date"
            name="due_date"
            value={formData.due_date}
            onChange={handleChange}
            disabled={loading}
          />
        </div>
        <div className="form-actions">
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Creating...' : 'Create Task'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/tasks')}
            className="btn-secondary"
            disabled={loading}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  )
}

