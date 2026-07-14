import apiClient from './apiClient';

export const districtsApi = {
  getAll: (page = 1, limit = 100) => apiClient.get('/districts', { params: { page, limit } }),
  getOne: (district) => apiClient.get(`/districts/${encodeURIComponent(district)}`),
  search: (query, page = 1, limit = 50) => apiClient.get('/districts/search', { params: { query, page, limit } }),
};
