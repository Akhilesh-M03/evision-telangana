import apiClient from './apiClient';

export const healthApi = {
  getHealth: () => apiClient.get('/health'),
  getLive: () => apiClient.get('/health/live'),
  getReady: () => apiClient.get('/health/ready'),
};
