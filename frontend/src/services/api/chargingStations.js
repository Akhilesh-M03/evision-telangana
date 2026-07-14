import apiClient from './apiClient';

export const chargingStationsApi = {
  getAll: (page = 1, limit = 50, district = null) => {
    const params = { page, limit };
    if (district) params.district = district;
    return apiClient.get('/charging-stations', { params });
  },
  getOne: (id) => apiClient.get(`/charging-stations/${id}`),
};
