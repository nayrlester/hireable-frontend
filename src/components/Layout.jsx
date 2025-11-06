import { Outlet, Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import './Layout.css'

export const Layout = () => {
  const { user, logout, isAdmin, isTaskCreator } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  return (
    <div className="layout">
      <nav className="navbar">
        <div className="navbar-brand">
          <Link to="/dashboard">Task Management</Link>
        </div>
        <div className="navbar-menu">
          <Link to="/dashboard" className="nav-link">Dashboard</Link>
          <Link to="/tasks" className="nav-link">Tasks</Link>
          {(isTaskCreator() || isAdmin()) && (
            <Link to="/tasks/new" className="nav-link">Create Task</Link>
          )}
          {isAdmin() && (
            <>
              <Link to="/users" className="nav-link">Users</Link>
              <Link to="/notifications" className="nav-link">Notifications</Link>
            </>
          )}
        </div>
        <div className="navbar-user">
          <span className="user-name">{user?.name}</span>
          <span className="user-role">({user?.role?.name})</span>
          <button onClick={handleLogout} className="logout-btn">Logout</button>
        </div>
      </nav>
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  )
}

