import apiClient from './client';

export const getMentions = async (slug, params = {}) => {
  const response = await apiClient.get(`/politicians/${slug}/mentions`, { params });
  return response.data;
};

export const getViralMentions = async (slug, limit = 10) => {
  const response = await apiClient.get(`/politicians/${slug}/mentions/viral`, { params: { limit } });
  return response.data;
};