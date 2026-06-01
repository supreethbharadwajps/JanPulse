import React, { useState, useEffect } from 'react';
import { getMentions } from '../../api/feed';
import useFeedStore from '../../store/feedStore';
import useSocket from '../../hooks/useSocket';
import PlatformBadge from '../shared/PlatformBadge';
import SentimentBadge from '../shared/SentimentBadge';
import { formatDateTime } from '../../utils/formatters';

const MentionFeed = ({ politicianSlug }) => {
  const { mentions, loading, error, fetchMentions, addMention } = useFeedStore();
  const { socket, connected } = useSocket(politicianSlug);
  const [filters, setFilters] = useState({
    platform: '',
    sentiment: '',
  });

  useEffect(() => {
    if (politicianSlug) {
      fetchMentions(politicianSlug, filters);
    }
  }, [politicianSlug, fetchMentions, filters]);

  useEffect(() => {
    if (!socket) return;

    // Listen for new mentions
    socket.on('mention:new', (data) => {
      if (data.politicianSlug === politicianSlug) {
        addMention(data.mention);
      }
    });

    return () => {
      socket.off('mention:new');
    };
  }, [socket, politicianSlug, addMention]);

  const handleFilterChange = (filterType, value) => {
    setFilters((prev) => ({
      ...prev,
      [filterType]: value,
    }));
  };

  if (error) {
    return (
      <div className="bg-gray-800 rounded-xl shadow-lg p-6">
        <h2 className="text-xl font-semibold mb-4">Mention Feed</h2>
        <div className="text-red-400">Error loading mentions: {error}</div>
      </div>
    );
  }

  return (
    <div className="bg-gray-800 rounded-xl shadow-lg p-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <h2 className="text-xl font-semibold">Mention Feed</h2>
        <div className="flex flex-wrap gap-2">
          <select
            value={filters.platform}
            onChange={(e) => handleFilterChange('platform', e.target.value)}
            className="bg-gray-700 border border-gray-600 text-white text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-2"
          >
            <option value="">All Platforms</option>
            <option value="twitter">Twitter</option>
            <option value="reddit">Reddit</option>
            <option value="news">News</option>
            <option value="youtube">YouTube</option>
          </select>
          <select
            value={filters.sentiment}
            onChange={(e) => handleFilterChange('sentiment', e.target.value)}
            className="bg-gray-700 border border-gray-600 text-white text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-2"
          >
            <option value="">All Sentiments</option>
            <option value="positive">Positive</option>
            <option value="negative">Negative</option>
            <option value="neutral">Neutral</option>
          </select>
        </div>
      </div>

      {loading && (
        <div className="flex justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
        </div>
      )}

      {!loading && (
        <div className="space-y-4 max-h-96 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-gray-600 scrollbar-track-gray-800">
          {mentions.length === 0 ? (
            <div className="text-center py-8 text-gray-400">
              No mentions found
            </div>
          ) : (
            mentions.map((mention) => (
              <div key={mention.id} className="border border-gray-700 rounded-lg p-4 hover:bg-gray-750 transition">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center space-x-2">
                    <PlatformBadge platform={mention.platform} />
                    <span className="font-medium">{mention.author}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <SentimentBadge sentiment={mention.sentiment} score={mention.sentiment_score} />
                    <span className="text-sm text-gray-400">
                      {formatDateTime(mention.published_at)}
                    </span>
                  </div>
                </div>
                <p className="mb-3 text-gray-200">{mention.content}</p>
                <div className="flex justify-between items-center">
                  <a
                    href={mention.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-400 hover:text-blue-300 text-sm flex items-center"
                  >
                    <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                    View Original
                  </a>
                  <div className="flex items-center space-x-4">
                    <span className="text-sm text-gray-400 flex items-center">
                      <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905a3.61 3.61 0 01-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5" />
                      </svg>
                      {mention.engagement_count}
                    </span>
                    {mention.is_viral && (
                      <span className="bg-amber-500 text-white text-xs px-2 py-1 rounded-full flex items-center">
                        <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                        </svg>
                        VIRAL
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      <div className="mt-6 pt-4 border-t border-gray-700 text-sm text-gray-400 flex items-center justify-between">
        <div className="flex items-center">
          {connected ? (
            <span className="flex items-center">
              <span className="flex h-3 w-3 mr-2">
                <span className="animate-ping absolute h-3 w-3 rounded-full bg-green-400 opacity-75"></span>
                <span className="relative h-3 w-3 rounded-full bg-green-500"></span>
              </span>
              Live updates connected
            </span>
          ) : (
            <span className="flex items-center">
              <span className="flex h-3 w-3 mr-2">
                <span className="relative h-3 w-3 rounded-full bg-red-500"></span>
              </span>
              Live updates disconnected
            </span>
          )}
        </div>
        <div>
          Showing {mentions.length} of {mentions.length} mentions
        </div>
      </div>
    </div>
  );
};

export default MentionFeed;