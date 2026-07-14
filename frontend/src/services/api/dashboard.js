import apiClient from './apiClient';

export const dashboardApi = {
  getOverview: () => apiClient.get('/dashboard/overview'),
  getStations: () => apiClient.get('/dashboard/stations'),
  getTrends: () => apiClient.get('/dashboard/trends'),
};
