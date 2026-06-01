import apiClient from './client';

export const getSentiment = async (slug) => {
  const response = await apiClient.get(`/politicians/${slug}/sentiment`);
  return response.data;
};

export const getSentimentHistory = async (slug, window = '24h', limit = 30) => {
  const response = await apiClient.get(`/politicians/${slug}/sentiment/history`, { params: { window, limit } });
  return response.data;
};

export const getSentimentBreakdown = async (slug) => {
  const response = await apiClient.get(`/politicians/${slug}/sentiment/breakdown`);
  return response.data;
};

export const getIssues = async (slug) => {
  const response = await apiClient.get(`/politicians/${slug}/issues`);
  return response.data;
};

export const getEmergingIssues = async (slug) => {
  const response = await apiClient.get(`/politicians/${slug}/issues/emerging`);
  return response.data;
};

export const getTopics = async (slug) => {
  const response = await apiClient.get(`/politicians/${slug}/issues/topics`);
  return response.data;
};

export const getSocialPosts = async (slug, limit = 20) => {
  const response = await apiClient.get(`/politicians/${slug}/posts`, { params: { limit } });
  return response.data;
};

export const getTopPosts = async (slug, limit = 10) => {
  const response = await apiClient.get(`/politicians/${slug}/posts/top`, { params: { limit } });
  return response.data;
};

export const getResponseBias = async (slug) => {
  const response = await apiClient.get(`/politicians/${slug}/posts/response-bias`);
  return response.data;
};