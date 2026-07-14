import apiClient from './apiClient';

export const assistantApi = {
  chat: async (query, district_name = null) => {
    const response = await apiClient.post('/assistant/chat', {
      message: query
    });
    return response.data;
  }
};
