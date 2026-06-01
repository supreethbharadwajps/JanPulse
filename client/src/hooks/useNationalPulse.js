import { useState, useEffect } from 'react';
import { getNationalPulse, getStatePulse, getPartySentiment } from '../api/pulse';

export const useNationalPulse = () => {
  const [nationalTopics, setNationalTopics] = useState([]);
  const [statePulse, setStatePulse] = useState(null);
  const [partySentiment, setPartySentiment] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchNationalPulse = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await getNationalPulse();
      setNationalTopics(response.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch national pulse data');
    } finally {
      setLoading(false);
    }
  };

  const fetchStatePulse = async (stateCode) => {
    setLoading(true);
    setError(null);

    try {
      const response = await getStatePulse(stateCode);
      setStatePulse(response.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch state pulse data');
    } finally {
      setLoading(false);
    }
  };

  const fetchPartySentiment = async (partySlug) => {
    setLoading(true);
    setError(null);

    try {
      const response = await getPartySentiment(partySlug);
      setPartySentiment(response.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch party sentiment data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNationalPulse();
  }, []);

  const refresh = async () => {
    fetchNationalPulse();
  };

  return {
    nationalTopics,
    statePulse,
    partySentiment,
    loading,
    error,
    fetchStatePulse,
    fetchPartySentiment,
    refresh,
  };
};