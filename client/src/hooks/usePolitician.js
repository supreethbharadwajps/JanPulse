import { useState, useEffect } from 'react';
import { getPolitician, updatePolitician } from '../api/politicians';

export const usePolitician = (slug) => {
  const [politician, setPolitician] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!slug) return;

    const fetchPolitician = async () => {
      setLoading(true);
      setError(null);

      try {
        const response = await getPolitician(slug);
        setPolitician(response.data);
      } catch (err) {
        setError(err.response?.data?.error || 'Failed to fetch politician data');
      } finally {
        setLoading(false);
      }
    };

    fetchPolitician();
  }, [slug]);

  const update = async (data) => {
    if (!slug) return;

    setLoading(true);
    setError(null);

    try {
      const response = await updatePolitician(slug, data);
      setPolitician(response.data);
      return response.data;
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update politician data');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    politician,
    loading,
    error,
    update,
  };
};