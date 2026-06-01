import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useTVMode } from '../hooks/useTVMode';

const TVMode = () => {
  const { slug } = useParams();
  const { snapshot, loading, error, refresh } = useTVMode(slug);
  const [currentPanel, setCurrentPanel] = useState(0);

  // Panel components
  const panels = [
    'overview',
    'mentions',
    'issues',
    'sentiment',
    'national',
    'social',
    'opposition',
  ];

  // Rotate panels every 45 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentPanel((prev) => (prev + 1) % panels.length);
    }, 45000);

    return () => clearInterval(interval);
  }, []);

  // Refresh data every 5 minutes
  useEffect(() => {
    const interval = setInterval(() => {
      refresh();
    }, 300000); // 5 minutes

    return () => clearInterval(interval);
  }, [refresh]);

  if (loading && !snapshot) {
    return (
      <div className="tv-mode flex items-center justify-center h-screen bg-gray-900">
        <div className="text-3xl text-white">Loading...</div>
      </div>
    );
  }

  if (error && !snapshot) {
    return (
      <div className="tv-mode flex items-center justify-center h-screen bg-gray-900">
        <div className="text-3xl text-red-500">{error}</div>
      </div>
    );
  }

  if (!snapshot) {
    return (
      <div className="tv-mode flex items-center justify-center h-screen bg-gray-900">
        <div className="text-3xl text-white">No data available</div>
      </div>
    );
  }

  const renderPanel = () => {
    switch (panels[currentPanel]) {
      case 'overview':
        return (
          <div className="tv-panel h-screen bg-gray-900 text-white p-8">
            <div className="tv-header flex justify-between items-start mb-12">
              <div>
                <h1 className="tv-title text-5xl font-bold mb-2">{snapshot.politician.name}</h1>
                <p className="text-2xl text-gray-300">
                  {snapshot.politician.position} • {snapshot.politician.party}
                </p>
              </div>
              <div className="text-right">
                <div className="tv-clock text-3xl font-mono">{new Date().toLocaleTimeString()}</div>
                <div className="text-xl text-gray-400 mt-2">Last updated: {new Date().toLocaleDateString()}</div>
              </div>
            </div>
            <div className="tv-content grid grid-cols-3 gap-8 h-4/5">
              <div className="tv-main col-span-2 bg-gray-800 rounded-2xl p-8 flex flex-col justify-center items-center">
                <h2 className="text-4xl mb-6">Current Sentiment Score</h2>
                <div className="tv-metric text-8xl font-bold text-green-500 mb-4">
                  {snapshot.currentSentiment?.overall_score || 'N/A'}
                </div>
                <div className="text-3xl text-gray-300">
                  {snapshot.currentSentiment?.overall_score > 70
                    ? 'Positive'
                    : snapshot.currentSentiment?.overall_score > 40
                    ? 'Neutral'
                    : 'Negative'}
                </div>
              </div>
              <div className="tv-sidebar space-y-6">
                <div className="tv-card bg-gray-800 rounded-2xl p-6 h-2/5 flex flex-col justify-center items-center">
                  <h3 className="text-3xl mb-4">Today's Mentions</h3>
                  <div className="tv-metric text-6xl font-bold text-blue-500">
                    {snapshot.currentSentiment?.total_mentions || 'N/A'}
                  </div>
                </div>
                <div className="tv-card bg-gray-800 rounded-2xl p-6 h-2/5 flex flex-col justify-center items-center">
                  <h3 className="text-3xl mb-4">Viral Alerts</h3>
                  <div className="tv-metric text-6xl font-bold text-amber-500">
                    {snapshot.recentMentions?.filter(m => m.is_viral).length || 0}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case 'mentions':
        return (
          <div className="tv-panel h-screen bg-gray-900 text-white p-8">
            <div className="tv-header flex justify-between items-center mb-8">
              <h1 className="tv-title text-5xl font-bold">Live Mentions Feed</h1>
              <div className="tv-clock text-3xl font-mono">{new Date().toLocaleTimeString()}</div>
            </div>
            <div className="tv-content h-5/6">
              <div className="tv-main bg-gray-800 rounded-2xl p-6 h-full">
                <h2 className="text-4xl mb-6">Recent Mentions</h2>
                <div className="grid grid-cols-2 gap-6 h-5/6 overflow-y-auto">
                  {snapshot.recentMentions?.slice(0, 8).map((mention) => (
                    <div key={mention.id} className="tv-card bg-gray-750 rounded-xl p-4">
                      <div className="flex justify-between items-start mb-3">
                        <div className="flex items-center">
                          <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center mr-3">
                            <span className="font-bold">{mention.platform.charAt(0).toUpperCase()}</span>
                          </div>
                          <div>
                            <div className="font-bold text-xl">{mention.author}</div>
                            <div className="text-gray-400 text-sm capitalize">{mention.platform}</div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className={`px-2 py-1 rounded-full text-sm font-medium ${
                            mention.sentiment === 'positive'
                              ? 'bg-green-900 text-green-300'
                              : mention.sentiment === 'negative'
                              ? 'bg-red-900 text-red-300'
                              : 'bg-gray-700 text-gray-300'
                          }`}>
                            {mention.sentiment}
                          </div>
                          <div className="text-gray-400 text-sm mt-1">
                            {new Date(mention.published_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </div>
                        </div>
                      </div>
                      <p className="text-lg mb-3 line-clamp-3">{mention.content}</p>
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
                        <div className="flex items-center text-lg">
                          <svg className="w-5 h-5 mr-1 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905a3.61 3.61 0 01-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5" />
                          </svg>
                          {mention.engagement_count}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );

      case 'issues':
        return (
          <div className="tv-panel h-screen bg-gray-900 text-white p-8">
            <div className="tv-header flex justify-between items-center mb-8">
              <h1 className="tv-title text-5xl font-bold">Constituency Issues</h1>
              <div className="tv-clock text-3xl font-mono">{new Date().toLocaleTimeString()}</div>
            </div>
            <div className="tv-content h-5/6">
              <div className="tv-main bg-gray-800 rounded-2xl p-6 h-full">
                <h2 className="text-4xl mb-6">Top Issues</h2>
                <div className="grid grid-cols-3 gap-6 h-5/6 overflow-y-auto">
                  {snapshot.topIssues?.slice(0, 9).map((issue, index) => (
                    <div key={index} className="tv-card bg-gray-750 rounded-xl p-5">
                      <h3 className="text-2xl font-bold mb-3">{issue.issue_label}</h3>
                      <div className="flex justify-between items-center mt-4">
                        <div className="text-4xl font-bold text-blue-400">
                          {issue.mention_count}
                        </div>
                        <div className={`text-xl font-bold ${
                          issue.is_emerging ? 'text-amber-500' : 'text-gray-500'
                        }`}>
                          {issue.is_emerging ? 'EMERGING' : ''}
                        </div>
                      </div>
                      <div className="mt-4">
                        Sentiment:
                        <span className={`text-2xl font-bold ml-2 ${
                          issue.sentiment_score > 70
                            ? 'text-green-500'
                            : issue.sentiment_score > 40
                            ? 'text-yellow-500'
                            : 'text-red-500'
                        }`}>
                          {issue.parseFloat(sentiment_score).toFixed(1)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );

      default:
        return (
          <div className="tv-mode flex items-center justify-center h-screen bg-gray-900">
            <div className="text-3xl text-white">Panel not implemented</div>
          </div>
        );
    }
  };

  return <div className="tv-mode">{renderPanel()}</div>;
};

export default TVMode;