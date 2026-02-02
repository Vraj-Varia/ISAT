/**
 * Utility function to safely extract error messages from various error formats
 * @param {any} error - The error object or string
 * @param {string} defaultMessage - Default message to use if error can't be parsed
 * @returns {string} - Safe error message string
 */
export const getErrorMessage = (error, defaultMessage = 'An error occurred') => {
  if (!error) return defaultMessage;

  // If error is already a string, return it
  if (typeof error === 'string') return error;

  // If error is an object, try to extract message
  if (typeof error === 'object') {
    // Check for common error message properties
    if (error.message) return error.message;
    if (error.error) return error.error;
    if (error.msg) return error.msg;
    if (error.details) return error.details;

    // If it has a data property, try that
    if (error.data && typeof error.data === 'string') return error.data;
    if (error.data && error.data.message) return error.data.message;

    // Fallback to string representation
    return JSON.stringify(error);
  }

  // Fallback for any other type
  return String(error);
};

/**
 * Format error for toast notifications
 * @param {any} error - The error object or string
 * @param {string} fallbackMessage - Fallback message for toast
 * @returns {string} - Safe error message for toast
 */
export const getToastError = (error, fallbackMessage = 'An error occurred') => {
  const message = getErrorMessage(error, fallbackMessage);

  // Ensure it's a reasonable length for a toast
  return message.length > 100 ? message.substring(0, 97) + '...' : message;
};
