import apiClient from './apiClient';

export const recommendationsApi = {
  getAllRecommendations: () => apiClient.get('/recommendations/'),
  getTopRecommendations: (limit = null) => {
    const params = limit ? { limit } : {};
    return apiClient.get('/recommendations/top', { params });
  },
  getPriorityScores: () => apiClient.get('/recommendations/priority'),
  getRecommendationSummary: () => apiClient.get('/recommendations/summary'),
  getRecommendationByDistrict: (districtName) => apiClient.get(`/recommendations/${encodeURIComponent(districtName)}`),
};
