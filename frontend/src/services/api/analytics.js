import apiClient from './apiClient';

export const analyticsApi = {
  getStatistics: () => apiClient.get('/analytics/statistics'),
  getProfile: (district) => apiClient.get(`/analytics/profile/${encodeURIComponent(district)}`),
  getTrends: () => apiClient.get('/analytics/trends'),
};
