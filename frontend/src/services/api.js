import axios from 'axios';

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

/**
 * Centralized Axios instance configured for credentialed HttpOnly cookie requests.
 */
const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Normalizes Axios errors into a consistent UI-friendly shape.
 * @param {unknown} error
 * @returns {{ message: string, status: number | null, data: any }}
 */
export const extractApiError = (error) => {
  if (axios.isAxiosError(error)) {
    if (error.response) {
      return {
        message:
          error.response.data?.message ||
          'Something went wrong. Please try again.',
        status: error.response.status,
        data: error.response.data || {},
      };
    }
    if (error.request) {
      return {
        message:
          'Unable to reach the server. Please check your connection and try again.',
        status: null,
        data: {},
      };
    }
  }

  return {
    message: error?.message || 'An unexpected error occurred.',
    status: null,
    data: {},
  };
};

export default api;
