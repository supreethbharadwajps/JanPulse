import { useState, useEffect } from 'react';
import { getTVConfig, getTVSnapshot } from '../api/tv';

export const useTVMode = (slug) => {
  const [config, setConfig] = useState(null);
  const [snapshot, setSnapshot] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!slug) return;

    const fetchTVData = async () => {
      setLoading(true);
      setError(null);

      try {
        const [configResponse, snapshotResponse] = await Promise.all([
          getTVConfig(slug),
          getTVSnapshot(slug),
        ]);

        setConfig(configResponse.data);
        setSnapshot(snapshotResponse.data);
      } catch (err) {
        setError(err.response?.data?.error || 'Failed to fetch TV mode data');
      } finally {
        setLoading(false);
      }
    };

    fetchTVData();
  }, [slug]);

  const refresh = async () => {
    if (!slug) return;

    setLoading(true);
    setError(null);

    try {
      const snapshotResponse = await getTVSnapshot(slug);
      setSnapshot(snapshotResponse.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to refresh TV mode data');
    } finally {
      setLoading(false);
    }
  };

  return {
    config,
    snapshot,
    loading,
    error,
    refresh,
  };
};