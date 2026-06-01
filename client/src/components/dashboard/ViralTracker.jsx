import React, { useState, useEffect } from 'react';
import { getViralMentions } from '../../api/feed';
import useSocket from '../../hooks/useSocket';
import PlatformBadge from '../shared/PlatformBadge';

const ViralTracker = ({ politicianSlug }) => {
  const [viralMentions, setViralMentions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { socket } = useSocket(politicianSlug);

  useEffect(() => {
    const fetchViralMentions = async () => {
      if (!politicianSlug) return;

      try {
        setLoading(true);
        const response = await getViralMentions(politicianSlug);
        setViralMentions(response.data.slice(0, 5)); // Top 5 viral mentions
        setLoading(false);
      } catch (err) {
        setError('Failed to load viral mentions');
        setLoading(false);
      }
    };

    fetchViralMentions();
  }, [politicianSlug]);

  useEffect(() => {
    if (!socket) return;

    // Listen for new viral alerts
    socket.on('alert:viral', (data) => {
      if (data.politicianSlug === politicianSlug) {
        // Add the new viral mention to the top of the list
        setViralMentions(prev => [data.mention, ...prev.slice(0, 4)]);
      }
    });

    return () => {
      socket.off('alert:viral');
    };
  }, [socket, politicianSlug]);

  if (loading) {
    return (
      <div className="bg-gray-800 rounded-xl shadow-lg p-6">
        <h2 className="text-xl font-semibold mb-4">Viral Tracker</h2>
        <div className="flex justify-center items-center h-40">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-gray-800 rounded-xl shadow-lg p-6">
        <h2 className="text-xl font-semibold mb-4">Viral Tracker</h2>
        <div className="text-red-400">Error: {error}</div>
      </div>
    );
  }

  return (
    <div className="bg-gray-800 rounded-xl shadow-lg p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold">Viral Tracker</h2>
        <span className="bg-amber-500 text-white text-xs px-2 py-1 rounded-full flex items-center">
          <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
          </svg>
          LIVE
        </span>
      </div>

      {viralMentions.length === 0 ? (
        <div className="text-center py-8 text-gray-400">
          No viral mentions detected
        </div>
      ) : (
        <div className="space-y-4">
          {viralMentions.map((mention, index) => (
            <div key={mention.id} className="border border-gray-700 rounded-lg p-4 hover:bg-gray-750 transition">
              <div className="flex justify-between items-start mb-2">
                <div className="flex items-center space-x-2">
                  <PlatformBadge platform={mention.platform} />
                  <span className="font-medium text-sm">{mention.author}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-xs text-gray-400">
                    {new Date(mention.published_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
              <p className="mb-3 text-sm text-gray-200 line-clamp-2">{mention.content}</p>
              <div className="flex justify-between items-center">
                <div className="flex items-center">
                  <svg className="w-4 h-4 mr-1 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                  <span className="text-xs text-amber-500 font-medium">
                    {mention.virality_score?.toFixed(1)} virality
                  </span>
                </div>
                <div className="flex items-center space-x-4">
                  <span className="text-xs text-gray-400 flex items-center">
                    <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905a3.61 3.61 0 01-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5" />
                    </svg>
                    {mention.engagement_count}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="mt-4 pt-4 border-t border-gray-700 text-xs text-gray-500">
        Showing top {viralMentions.length} viral mentions
      </div>
    </div>
  );
};

export default ViralTracker;