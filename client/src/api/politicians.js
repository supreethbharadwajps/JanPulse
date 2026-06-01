import apiClient from './client';

export const getPoliticians = async () => {
  const response = await apiClient.get('/politicians');
  return response.data;
};

export const getPolitician = async (slug) => {
  const response = await apiClient.get(`/politicians/${slug}`);
  return response.data;
};

export const createPolitician = async (politicianData) => {
  const response = await apiClient.post('/politicians', politicianData);
  return response.data;
};

export const updatePolitician = async (slug, politicianData) => {
  const response = await apiClient.put(`/politicians/${slug}`, politicianData);
  return response.data;
};

export const deletePolitician = async (slug) => {
  const response = await apiClient.delete(`/politicians/${slug}`);
  return response.data;
};