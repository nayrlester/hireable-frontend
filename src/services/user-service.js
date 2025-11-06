import apiClient from './api'

/**
 * User Service
 * Handles all user-related API calls with proper error handling
 */
export const userService = {
  /**
   * Get all users
   * @returns {Promise<Object>} Response object with success, data, and message
   */
  async getAll() {
    try {
      const response = await apiClient.get('/users')
      return response.data
    } catch (error) {
      throw this.handleError(error)
    }
  },

  /**
   * Get a user by ID
   * @param {number|string} id - User ID
   * @returns {Promise<Object>} Response object with success, data, and message
   */
  async getById(id) {
    try {
      const response = await apiClient.get(`/users/${id}`)
      return response.data
    } catch (error) {
      throw this.handleError(error)
    }
  },

  /**
   * Create a new user
   * @param {Object} userData - User data (email, password, fullName, roleSlug)
   * @returns {Promise<Object>} Response object with success, data, and message
   */
  async create(userData) {
    try {
      const response = await apiClient.post('/users', userData)
      return response.data
    } catch (error) {
      throw this.handleError(error)
    }
  },

  /**
   * Update an existing user
   * @param {number|string} id - User ID
   * @param {Object} userData - User data to update
   * @returns {Promise<Object>} Response object with success, data, and message
   */
  async update(id, userData) {
    try {
      const response = await apiClient.put(`/users/${id}`, userData)
      return response.data
    } catch (error) {
      throw this.handleError(error)
    }
  },

  /**
   * Delete a user
   * @param {number|string} id - User ID
   * @returns {Promise<Object>} Response object with success, data, and message
   */
  async delete(id) {
    try {
      const response = await apiClient.delete(`/users/${id}`)
      return response.data
    } catch (error) {
      throw this.handleError(error)
    }
  },

  /**
   * Get all task takers (accessible to Task Creators and Admins)
   * @returns {Promise<Array>} Array of task taker users
   */
  async getTaskTakers() {
    try {
      const response = await apiClient.get('/users/task-takers')
      if (response.data.success) {
        return response.data.data || []
      }
      throw new Error(response.data.message || 'Failed to get task takers')
    } catch (error) {
      throw this.handleError(error)
    }
  },

  /**
   * Handle API errors and extract meaningful error messages
   * @param {Error} error - Axios error object
   * @returns {Error} Formatted error with user-friendly message
   */
  handleError(error) {
    if (error.response?.data?.message) {
      // Server returned an error message
      return new Error(error.response.data.message)
    } else if (error.response?.data?.error) {
      // Alternative error format
      return new Error(error.response.data.error)
    } else if (error.message) {
      // Network or other error
      return new Error(error.message)
    } else {
      // Fallback error message
      return new Error('An unexpected error occurred')
    }
  },
}

