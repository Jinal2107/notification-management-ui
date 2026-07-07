import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || '';

const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Centralized error handler
const handleError = (error) => {
  const errorMessage = error.response?.data?.message || error.message || 'An unexpected error occurred';
  throw new Error(errorMessage);
};

export const api = {
  get: async (endpoint, config = {}) => {
    try {
      const response = await axiosInstance.get(endpoint, config);
      return response.data;
    } catch (error) {
      return handleError(error);
    }
  },

  post: async (endpoint, body, config = {}) => {
    try {
      const response = await axiosInstance.post(endpoint, body, config);
      return response.data;
    } catch (error) {
      return handleError(error);
    }
  },

  put: async (endpoint, body, config = {}) => {
    try {
      const response = await axiosInstance.put(endpoint, body, config);
      return response.data;
    } catch (error) {
      return handleError(error);
    }
  },

  delete: async (endpoint, config = {}) => {
    try {
      const response = await axiosInstance.delete(endpoint, config);
      return response.data;
    } catch (error) {
      return handleError(error);
    }
  },
};

export default api;
