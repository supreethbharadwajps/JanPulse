import { useState, useEffect } from 'react';
import { getMentions, getViralMentions } from '../api/feed';

export const useFeed = (politicianSlug) => {
  const [mentions, setMentions] = useState([]);
  const [viralMentions, setViralMentions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    pages: 0,
  });

  useEffect(() => {
    if (!politicianSlug) return;

    const fetchFeedData = async () => {
      setLoading(true);
      setError(null);

      try {
        const [mentionsResponse, viralResponse] = await Promise.all([
          getMentions(politicianSlug, { page: 1, limit: 20 }),
          getViralMentions(politicianSlug),
        ]);

        setMentions(mentionsResponse.data);
        setPagination(mentionsResponse.pagination);
        setViralMentions(viralResponse.data);
      } catch (err) {
        setError(err.response?.data?.error || 'Failed to fetch feed data');
      } finally {
        setLoading(false);
      }
    };

    fetchFeedData();
  }, [politicianSlug]);

  const loadMoreMentions = async () => {
    if (!politicianSlug || pagination.page >= pagination.pages) return;

    setLoading(true);
    setError(null);

    try {
      const response = await getMentions(politicianSlug, {
        page: pagination.page + 1,
        limit: pagination.limit,
      });

      setMentions(prev => [...prev, ...response.data]);
      setPagination(response.pagination);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load more mentions');
    } finally {
      setLoading(false);
    }
  };

  const refresh = async () => {
    if (!politicianSlug) return;

    setLoading(true);
    setError(null);

    try {
      const [mentionsResponse, viralResponse] = await Promise.all([
        getMentions(politicianSlug, { page: 1, limit: 20 }),
        getViralMentions(politicianSlug),
      ]);

      setMentions(mentionsResponse.data);
      setPagination(mentionsResponse.pagination);
      setViralMentions(viralResponse.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to refresh feed data');
    } finally {
      setLoading(false);
    }
  };

  return {
    mentions,
    viralMentions,
    pagination,
    loading,
    error,
    loadMoreMentions,
    refresh,
  };
};