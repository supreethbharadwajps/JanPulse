import { useState, useEffect } from 'react';
import { getSocialPosts, getTopPosts, getResponseBias } from '../api/analytics';

export const useSocialAnalytics = (politicianSlug) => {
  const [socialPosts, setSocialPosts] = useState([]);
  const [topPosts, setTopPosts] = useState([]);
  const [responseBias, setResponseBias] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!politicianSlug) return;

    const fetchSocialData = async () => {
      setLoading(true);
      setError(null);

      try {
        const [postsResponse, topResponse, biasResponse] = await Promise.all([
          getSocialPosts(politicianSlug),
          getTopPosts(politicianSlug),
          getResponseBias(politicianSlug),
        ]);

        setSocialPosts(postsResponse.data);
        setTopPosts(topResponse.data);
        setResponseBias(biasResponse.data);
      } catch (err) {
        setError(err.response?.data?.error || 'Failed to fetch social analytics');
      } finally {
        setLoading(false);
      }
    };

    fetchSocialData();
  }, [politicianSlug]);

  const refresh = async () => {
    if (!politicianSlug) return;

    setLoading(true);
    setError(null);

    try {
      const [postsResponse, topResponse, biasResponse] = await Promise.all([
        getSocialPosts(politicianSlug),
        getTopPosts(politicianSlug),
        getResponseBias(politicianSlug),
      ]);

      setSocialPosts(postsResponse.data);
      setTopPosts(topResponse.data);
      setResponseBias(biasResponse.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to refresh social analytics');
    } finally {
      setLoading(false);
    }
  };

  return {
    socialPosts,
    topPosts,
    responseBias,
    loading,
    error,
    refresh,
  };
};