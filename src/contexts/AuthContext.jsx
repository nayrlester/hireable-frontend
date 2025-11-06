import { createContext, useContext, useState, useEffect } from 'react'
import { authService } from '../services/auth-service'

const AuthContext = createContext(null)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('token')
      const storedUser = localStorage.getItem('user')

      if (token && storedUser) {
        try {
          const response = await authService.getCurrentUser()
          if (response.success) {
            setUser(response.data)
            localStorage.setItem('user', JSON.stringify(response.data))
          } else {
            localStorage.removeItem('token')
            localStorage.removeItem('user')
          }
        } catch (error) {
          localStorage.removeItem('token')
          localStorage.removeItem('user')
        }
      }
      setLoading(false)
    }

    initAuth()
  }, [])

  const login = async (email, password) => {
    try {
      const response = await authService.login(email, password)
      if (response.success && response.data) {
        const { token, user } = response.data
        if (token && user) {
          localStorage.setItem('token', token)
          localStorage.setItem('user', JSON.stringify(user))
          setUser(user)
          return { success: true, data: { token, user } }
        }
        throw new Error('Invalid response format from server')
      }
      throw new Error(response.message || 'Login failed')
    } catch (error) {
      throw error
    }
  }

  const register = async (userData) => {
    const response = await authService.register(userData)
    if (response.success) {
      return response
    }
    throw new Error(response.message || 'Registration failed')
  }

  const logout = async () => {
    try {
      await authService.logout()
    } catch (error) {
      console.error('Logout error:', error)
    } finally {
      setUser(null)
      localStorage.removeItem('token')
      localStorage.removeItem('user')
    }
  }

  const isAdmin = () => {
    return user && user.role && user.role.slug === 'admin'
  }

  const isTaskCreator = () => {
    return user && user.role && user.role.slug === 'task-creator'
  }

  const isTaskTaker = () => {
    return user && user.role && user.role.slug === 'task-taker'
  }

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    isAdmin,
    isTaskCreator,
    isTaskTaker
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

