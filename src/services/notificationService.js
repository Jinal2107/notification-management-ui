import api from './api';

export const notificationService = {
  createNotification: (notificationData) => {
    return api.post('/api/notifications', notificationData);
  },
  
  getNotifications: (params = {}) => {
    return api.get('/api/notifications', { params });
  },

  retryNotification: (id) => {
    return api.post(`/api/notifications/${id}/retry`);
  },

  getDashboardData: () => {
    return api.get('/api/dashboard');
  }
};

export default notificationService;
