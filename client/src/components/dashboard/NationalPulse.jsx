import React, { useState, useEffect } from 'react';
import { getNationalPulse } from '../../api/pulse';
import { getSentimentColor } from '../../utils/formatters';
import { formatNumber } from '../../utils/formatters';

const NationalPulse = () => {
  const [nationalTopics, setNationalTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchNationalPulse = async () => {
      try {
        setLoading(true);
        const response = await getNationalPulse();
        setNationalTopics(response.data);
        setLoading(false);
      } catch (err) {
        setError('Failed to load national pulse data');
        setLoading(false);
      }
    };

    fetchNationalPulse();
  }, []);

  const sentimentColor = (sentiment) => {
    return getSentimentColor(sentiment);
  };

  if (loading) {
    return (
      <div className="bg-gray-800 rounded-xl shadow-lg p-6">
        <h2 className="text-xl font-semibold mb-4">National Pulse</h2>
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-gray-800 rounded-xl shadow-lg p-6">
        <h2 className="text-xl font-semibold mb-4">National Pulse</h2>
        <div className="text-red-400">Error: {error}</div>
      </div>
    );
  }

  return (
    <div className="bg-gray-800 rounded-xl shadow-lg p-6">
      <h2 className="text-xl font-semibold mb-4">National Pulse</h2>
      <div className="space-y-4">
        {nationalTopics.length === 0 ? (
          <div className="text-gray-400 text-center py-8">
            No national topics data available
          </div>
        ) : (
          nationalTopics.map((topic, index) => (
            <div key={index} className="border border-gray-700 rounded-lg p-4">
              <div className="flex justify-between items-center mb-2">
                <h3 className="font-medium text-lg">{topic.topic}</h3>
                <span className={`font-bold ${sentimentColor(topic.sentiment)}`}>
                  {topic.sentiment?.toFixed(1)}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <div className="w-full bg-gray-700 rounded-full h-2">
                  <div
                    className="bg-blue-500 h-2 rounded-full"
                    style={{ width: `${(topic.volume / 15000) * 100}%` }}
                  ></div>
                </div>
                <span className="text-sm text-gray-400 ml-3">
                  {formatNumber(topic.volume || 0)}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default NationalPulse;