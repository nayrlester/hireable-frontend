import apiClient from './api'

/**
 * Task Service
 * Handles all task-related API calls with proper error handling
 */
export const taskService = {
  /**
   * Get all tasks for the authenticated user
   * @returns {Promise<Object>} Response object with success, data, and message
   */
  async getAll() {
    try {
      const response = await apiClient.get('/tasks')
      return response.data
    } catch (error) {
      throw this.handleError(error)
    }
  },

  /**
   * Get a task by ID
   * @param {number|string} id - Task ID
   * @returns {Promise<Object>} Response object with success, data, and message
   */
  async getById(id) {
    try {
      const response = await apiClient.get(`/tasks/${id}`)
      return response.data
    } catch (error) {
      throw this.handleError(error)
    }
  },

  /**
   * Create a new task
   * @param {Object} taskData - Task data (title, description, assignedTo, dueDate, status)
   * @returns {Promise<Object>} Response object with success, data, and message
   */
  async create(taskData) {
    try {
      const response = await apiClient.post('/tasks', taskData)
      return response.data
    } catch (error) {
      throw this.handleError(error)
    }
  },

  /**
   * Update an existing task
   * @param {number|string} id - Task ID
   * @param {Object} taskData - Task data to update
   * @returns {Promise<Object>} Response object with success, data, and message
   */
  async update(id, taskData) {
    try {
      const response = await apiClient.put(`/tasks/${id}`, taskData)
      return response.data
    } catch (error) {
      throw this.handleError(error)
    }
  },

  /**
   * Mark a task as completed
   * @param {number|string} id - Task ID
   * @returns {Promise<Object>} Response object with success, data, and message
   */
  async complete(id) {
    try {
      const response = await apiClient.patch(`/tasks/${id}/complete`)
      return response.data
    } catch (error) {
      throw this.handleError(error)
    }
  },

  /**
   * Delete a task
   * @param {number|string} id - Task ID
   * @returns {Promise<Object>} Response object with success, data, and message
   */
  async delete(id) {
    try {
      const response = await apiClient.delete(`/tasks/${id}`)
      return response.data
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

