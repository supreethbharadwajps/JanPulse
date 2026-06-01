import apiClient from './client';

export const getNationalPulse = async () => {
  const response = await apiClient.get('/pulse/national');
  return response.data;
};

export const getStatePulse = async (stateCode) => {
  const response = await apiClient.get(`/pulse/state/${stateCode}`);
  return response.data;
};

export const getPartySentiment = async (partySlug) => {
  const response = await apiClient.get(`/pulse/party/${partySlug}`);
  return response.data;
};