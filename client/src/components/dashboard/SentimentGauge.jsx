import React, { useState, useEffect } from 'react';
import { getSentiment } from '../../api/analytics';
import useSocket from '../../hooks/useSocket';
import { getSentimentLabel, getSentimentColor } from '../../utils/formatters';

const SentimentGauge = ({ politicianSlug }) => {
  const [sentimentData, setSentimentData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { socket } = useSocket(politicianSlug);

  useEffect(() => {
    const fetchSentiment = async () => {
      if (!politicianSlug) return;

      try {
        setLoading(true);
        const response = await getSentiment(politicianSlug);
        setSentimentData(response.data);
        setLoading(false);
     } catch (err) {
  if (err.response?.status === 404) {
    setLoading(false);
    // No data yet, show empty state
  } else {
    setError('Failed to load sentiment data');
    setLoading(false);
  }
}
    };

    fetchSentiment();
  }, [politicianSlug]);

  useEffect(() => {
    if (!socket) return;

    // Listen for sentiment updates
    socket.on('sentiment:update', (data) => {
      if (data.politicianSlug === politicianSlug) {
        setSentimentData(data);
      }
    });

    return () => {
      socket.off('sentiment:update');
    };
  }, [socket, politicianSlug]);

  if (loading) {
    return (
      <div className="bg-gray-800 rounded-xl shadow-lg p-6">
        <h2 className="text-xl font-semibold mb-4">Sentiment Score</h2>
        <div className="flex justify-center items-center h-40">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-gray-800 rounded-xl shadow-lg p-6">
        <h2 className="text-xl font-semibold mb-4">Sentiment Score</h2>
        <div className="text-red-400">Error: {error}</div>
      </div>
    );
  }

 if (!sentimentData) {
  return (
    <div className="bg-gray-800 rounded-xl shadow-lg p-6">
      <h2 className="text-xl font-semibold mb-4">Sentiment Score</h2>
      <div className="flex flex-col items-center justify-center h-40 text-gray-400">
        <svg className="w-10 h-10 mb-3 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
        <p className="text-sm">No sentiment data yet</p>
        <p className="text-xs text-gray-500 mt-1">Data will appear after first ingestion cycle</p>
      </div>
    </div>
  );
}

  const score = parseFloat(sentimentData.overall_score) || 0;
  const sentimentLabel = getSentimentLabel(score);
  const sentimentColor = getSentimentColor(score);

  return (
    <div className="bg-gray-800 rounded-xl shadow-lg p-6">
      <h2 className="text-xl font-semibold mb-4">Sentiment Score</h2>
      <div className="flex flex-col items-center">
        <div className={`text-5xl md:text-6xl font-bold ${sentimentColor} mb-2`}>
          {parseFloat(score).toFixed(1)}
        </div>
        <div className="text-lg text-gray-300 mb-6">{sentimentLabel}</div>
        <div className="w-full mt-4">
          <div className="flex justify-between text-sm text-gray-400 mb-2">
            <span>Negative</span>
            <span>Neutral</span>
            <span>Positive</span>
          </div>
          <div className="w-full bg-gray-700 rounded-full h-4 relative">
            <div
              className="bg-gradient-to-r from-red-500 via-yellow-500 to-green-500 h-4 rounded-full"
              style={{ width: '100%' }}
            ></div>
            <div
              className="absolute h-6 w-1 bg-white rounded-full -mt-1 shadow-lg"
              style={{ left: `${Math.min(Math.max(score, 0), 100)}%`, transform: 'translateX(-50%)' }}
            ></div>
          </div>
        </div>
        <div className="mt-8 w-full">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="p-3 bg-gray-750 rounded-lg">
              <div className="text-2xl font-bold text-green-500">
                {sentimentData.positive_count || 0}
              </div>
              <div className="text-sm text-gray-400 mt-1">Positive</div>
            </div>
            <div className="p-3 bg-gray-750 rounded-lg">
              <div className="text-2xl font-bold text-yellow-500">
                {sentimentData.neutral_count || 0}
              </div>
              <div className="text-sm text-gray-400 mt-1">Neutral</div>
            </div>
            <div className="p-3 bg-gray-750 rounded-lg">
              <div className="text-2xl font-bold text-red-500">
                {sentimentData.negative_count || 0}
              </div>
              <div className="text-sm text-gray-400 mt-1">Negative</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SentimentGauge;