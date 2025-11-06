import apiClient from './api'

/**
 * Notification Service
 * Handles all notification-related API calls with proper error handling
 */
export const notificationService = {
  /**
   * Send team update notification
   * @param {string} subject - Notification subject
   * @param {string} message - Notification message
   * @param {Array<string>} recipientEmails - Array of recipient email addresses
   * @returns {Promise<Object>} Response object with success, data, and message
   */
  async notifyTeamUpdate(subject, message, recipientEmails) {
    try {
      const response = await apiClient.post('/notifications/team-update', {
        subject,
        message,
        recipient_emails: recipientEmails,
      })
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
      return new Error('An unexpected error occurred while sending notifications')
    }
  },
}

