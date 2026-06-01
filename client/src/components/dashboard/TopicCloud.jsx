import React, { useState, useEffect } from 'react';
import { getTopics } from '../../api/analytics';
import { prepareTopicCloudData } from '../../utils/chartHelpers';

const TopicCloud = ({ politicianSlug }) => {
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchTopics = async () => {
      if (!politicianSlug) return;

      try {
        setLoading(true);
        const response = await getTopics(politicianSlug);
        setTopics(response.data);
        setLoading(false);
      } catch (err) {
        setError('Failed to load topic data');
        setLoading(false);
      }
    };

    fetchTopics();
  }, [politicianSlug]);

  // Prepare data for topic cloud
  const topicCloudData = prepareTopicCloudData(topics);

  if (loading) {
    return (
      <div className="bg-gray-800 rounded-xl shadow-lg p-6">
        <h2 className="text-xl font-semibold mb-4">Trending Topics</h2>
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-gray-800 rounded-xl shadow-lg p-6">
        <h2 className="text-xl font-semibold mb-4">Trending Topics</h2>
        <div className="text-red-400">Error: {error}</div>
      </div>
    );
  }

  if (topics.length === 0) {
    return (
      <div className="bg-gray-800 rounded-xl shadow-lg p-6">
        <h2 className="text-xl font-semibold mb-4">Trending Topics</h2>
        <div className="text-gray-400 text-center py-8">
          No topic data available
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-800 rounded-xl shadow-lg p-6">
      <h2 className="text-xl font-semibold mb-4">Trending Topics</h2>
      <div className="flex flex-wrap justify-center items-center gap-3 p-4 min-h-64">
        {topicCloudData.map((topic, index) => (
          <span
            key={index}
            className="inline-block px-3 py-1 bg-blue-900 bg-opacity-50 rounded-full text-white cursor-pointer hover:bg-blue-800 transition"
            style={{
              fontSize: `${topic.fontSize}px`,
              fontWeight: topic.value > topicCloudData[0].value * 0.7 ? 'bold' : 'normal',
            }}
          >
            {topic.text}
          </span>
        ))}
      </div>
    </div>
  );
};

export default TopicCloud;