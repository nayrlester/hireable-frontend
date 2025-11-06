import { Navigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner">Loading...</div>
      </div>
    )
  }

  const token = localStorage.getItem('token')
  const storedUser = localStorage.getItem('user')

  if (!user && (!token || !storedUser)) {
    return <Navigate to="/login" replace />
  }

  return children
}

