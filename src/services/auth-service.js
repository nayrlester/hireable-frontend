import apiClient from './api'

export const authService = {
  async register(userData) {
    const response = await apiClient.post('/register', userData)
    return response.data
  },

  async login(email, password) {
    try {
      const response = await apiClient.post('/login', { email, password })
      return response.data
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message || 'Login failed'
      const loginError = new Error(errorMessage)
      loginError.response = error.response
      throw loginError
    }
  },

  async getCurrentUser() {
    const response = await apiClient.get('/me')
    return response.data
  },

  async logout() {
    await apiClient.post('/logout')
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  }
}

