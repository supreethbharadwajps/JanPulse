import { useState, useEffect } from 'react';
import { getSentiment, getSentimentHistory } from '../api/analytics';

export const useSentiment = (politicianSlug) => {
  const [currentSentiment, setCurrentSentiment] = useState(null);
  const [sentimentHistory, setSentimentHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!politicianSlug) return;

    const fetchSentimentData = async () => {
      setLoading(true);
      setError(null);

      try {
        const [currentResponse, historyResponse] = await Promise.all([
          getSentiment(politicianSlug),
          getSentimentHistory(politicianSlug),
        ]);

        setCurrentSentiment(currentResponse.data);
        setSentimentHistory(historyResponse.data);
      } catch (err) {
        setError(err.response?.data?.error || 'Failed to fetch sentiment data');
      } finally {
        setLoading(false);
      }
    };

    fetchSentimentData();
  }, [politicianSlug]);

  const refresh = async () => {
    if (!politicianSlug) return;

    setLoading(true);
    setError(null);

    try {
      const [currentResponse, historyResponse] = await Promise.all([
        getSentiment(politicianSlug),
        getSentimentHistory(politicianSlug),
      ]);

      setCurrentSentiment(currentResponse.data);
      setSentimentHistory(historyResponse.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to refresh sentiment data');
    } finally {
      setLoading(false);
    }
  };

  return {
    currentSentiment,
    sentimentHistory,
    loading,
    error,
    refresh,
  };
};