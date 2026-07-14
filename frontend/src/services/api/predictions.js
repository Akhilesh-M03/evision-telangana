import apiClient from './apiClient';

export const predictionsApi = {
  generatePredictions: (districtId = null) => {
    const params = districtId ? { district_id: districtId } : {};
    return apiClient.post('/predictions/', null, { params });
  },
  getLatestPredictions: () => apiClient.get('/predictions/latest'),
  getPredictionByDistrict: (districtName) => apiClient.get(`/predictions/${encodeURIComponent(districtName)}`),
};
