import { useState, useEffect } from 'react';
import { getIssues, getEmergingIssues } from '../api/analytics';

export const useConstituencyIssues = (politicianSlug) => {
  const [issues, setIssues] = useState([]);
  const [emergingIssues, setEmergingIssues] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!politicianSlug) return;

    const fetchIssuesData = async () => {
      setLoading(true);
      setError(null);

      try {
        const [issuesResponse, emergingResponse] = await Promise.all([
          getIssues(politicianSlug),
          getEmergingIssues(politicianSlug),
        ]);

        setIssues(issuesResponse.data);
        setEmergingIssues(emergingResponse.data);
      } catch (err) {
        setError(err.response?.data?.error || 'Failed to fetch constituency issues');
      } finally {
        setLoading(false);
      }
    };

    fetchIssuesData();
  }, [politicianSlug]);

  const refresh = async () => {
    if (!politicianSlug) return;

    setLoading(true);
    setError(null);

    try {
      const [issuesResponse, emergingResponse] = await Promise.all([
        getIssues(politicianSlug),
        getEmergingIssues(politicianSlug),
      ]);

      setIssues(issuesResponse.data);
      setEmergingIssues(emergingResponse.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to refresh constituency issues');
    } finally {
      setLoading(false);
    }
  };

  return {
    issues,
    emergingIssues,
    loading,
    error,
    refresh,
  };
};