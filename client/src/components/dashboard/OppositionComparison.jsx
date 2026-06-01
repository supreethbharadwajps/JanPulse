import React, { useState } from 'react';
import { getSentimentColor, getTrendColor, getTrendIndicator } from '../../utils/formatters';

const OppositionComparison = ({ politicianSlug }) => {
  // Mock data for demonstration
  const [oppositionData] = useState([
    {
      name: 'Rival Politician 1',
      party: 'Opposition Party',
      sentiment: 45.2,
      mentions: 1240,
      trend: 2.1
    },
    {
      name: 'Rival Politician 2',
      party: 'Another Party',
      sentiment: 58.7,
      mentions: 980,
      trend: -1.3
    },
    {
      name: 'Party Average',
      party: 'Overall',
      sentiment: 52.3,
      mentions: 5620,
      trend: 0.8
    }
  ]);

  const getCurrentPoliticianData = () => {
    // This would be fetched from API in a real implementation
    return {
      name: 'Current Politician',
      party: 'Your Party',
      sentiment: 67.8,
      mentions: 1870,
      trend: 3.2
    };
  };

  const currentPolitician = getCurrentPoliticianData();

  const sentimentColor = (sentiment) => {
    return getSentimentColor(sentiment);
  };

  const trendColor = (trend) => {
    return getTrendColor(trend);
  };

  const trendIndicator = (trend) => {
    return getTrendIndicator(trend);
  };

  return (
    <div className="bg-gray-800 rounded-xl shadow-lg p-6">
      <h2 className="text-xl font-semibold mb-4">Opposition Comparison</h2>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-700">
          <thead>
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Politician</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Party</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Sentiment</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Mentions</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Trend</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-700">
            <tr className="bg-gray-750">
              <td className="px-4 py-4 whitespace-nowrap">
                <div className="font-medium">{currentPolitician.name}</div>
              </td>
              <td className="px-4 py-4 whitespace-nowrap">
                <div className="text-gray-400">{currentPolitician.party}</div>
              </td>
              <td className="px-4 py-4 whitespace-nowrap">
                <div className={`font-bold ${sentimentColor(currentPolitician.sentiment)}`}>
                  {currentPolitician.sentiment.toFixed(1)}
                </div>
              </td>
              <td className="px-4 py-4 whitespace-nowrap">
                <div>{currentPolitician.mentions.toLocaleString()}</div>
              </td>
              <td className="px-4 py-4 whitespace-nowrap">
                <div className={`font-medium ${trendColor(currentPolitician.trend)}`}>
                  {trendIndicator(currentPolitician.trend)} {Math.abs(currentPolitician.trend).toFixed(1)}%
                </div>
              </td>
            </tr>
            {oppositionData.map((opponent, index) => (
              <tr key={index}>
                <td className="px-4 py-4 whitespace-nowrap">
                  <div className="font-medium">{opponent.name}</div>
                </td>
                <td className="px-4 py-4 whitespace-nowrap">
                  <div className="text-gray-400">{opponent.party}</div>
                </td>
                <td className="px-4 py-4 whitespace-nowrap">
                  <div className={sentimentColor(opponent.sentiment)}>
                    {opponent.sentiment.toFixed(1)}
                  </div>
                </td>
                <td className="px-4 py-4 whitespace-nowrap">
                  <div>{opponent.mentions.toLocaleString()}</div>
                </td>
                <td className="px-4 py-4 whitespace-nowrap">
                  <div className={trendColor(opponent.trend)}>
                    {trendIndicator(opponent.trend)} {Math.abs(opponent.trend).toFixed(1)}%
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-6 p-4 bg-gray-750 rounded-lg">
        <h3 className="font-medium mb-2">Insights</h3>
        <ul className="list-disc pl-5 space-y-1 text-sm text-gray-300">
          <li>Your sentiment score is higher than all opponents</li>
          <li>You have the highest mention volume among compared politicians</li>
          <li>Your positive trend indicates growing public support</li>
        </ul>
      </div>
    </div>
  );
};

export default OppositionComparison;