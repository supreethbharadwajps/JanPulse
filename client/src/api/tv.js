import apiClient from './client';

export const getTVConfig = async (slug) => {
  const response = await apiClient.get(`/tv/${slug}/config`);
  return response.data;
};

export const getTVSnapshot = async (slug) => {
  const response = await apiClient.get(`/tv/${slug}/snapshot`);
  return response.data;
};