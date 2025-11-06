import { useEffect, useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { taskService } from '../services/task-service'
import './Dashboard.css'

export const Dashboard = () => {
  const { user, isAdmin, isTaskCreator, isTaskTaker } = useAuth()
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    inProgress: 0,
    completed: 0
  })

  useEffect(() => {
    loadTasks()
  }, [])

  const loadTasks = async () => {
    try {
      const response = await taskService.getAll()
      if (response.success) {
        const tasksData = response.data || []
        setTasks(tasksData)
        
        const statsData = {
          total: tasksData.length,
          pending: tasksData.filter(t => t.status === 'pending').length,
          inProgress: tasksData.filter(t => t.status === 'in_progress').length,
          completed: tasksData.filter(t => t.status === 'completed').length
        }
        setStats(statsData)
      }
    } catch (error) {
      console.error('Error loading tasks:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="loading">Loading dashboard...</div>
  }

  return (
    <div className="dashboard">
      <h1>Dashboard</h1>
      <div className="welcome-message">
        <p>Welcome, {user?.name}!</p>
        <p className="role-badge">Role: {user?.role?.name}</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <h3>Total Tasks</h3>
          <p className="stat-number">{stats.total}</p>
        </div>
        <div className="stat-card">
          <h3>Pending</h3>
          <p className="stat-number">{stats.pending}</p>
        </div>
        <div className="stat-card">
          <h3>In Progress</h3>
          <p className="stat-number">{stats.inProgress}</p>
        </div>
        <div className="stat-card">
          <h3>Completed</h3>
          <p className="stat-number">{stats.completed}</p>
        </div>
      </div>

      <div className="permissions-info">
        <h2>Your Permissions</h2>
        <ul>
          {isAdmin() && (
            <>
              <li>View and manage all tasks</li>
              <li>View and manage all users</li>
              <li>Send team notifications</li>
              <li>Create and assign tasks</li>
            </>
          )}
          {isTaskCreator() && (
            <>
              <li>Create and assign tasks</li>
              <li>View tasks you created</li>
              <li>Update tasks you created</li>
            </>
          )}
          {isTaskTaker() && (
            <>
              <li>View tasks assigned to you</li>
              <li>Complete tasks assigned to you</li>
            </>
          )}
        </ul>
      </div>
    </div>
  )
}

