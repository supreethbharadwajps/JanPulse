import React from 'react';

const SentimentBadge = ({ sentiment, score }) => {
  const getSentimentStyle = () => {
    switch (sentiment?.toLowerCase()) {
      case 'positive':
        return 'bg-green-500 text-white';
      case 'negative':
        return 'bg-red-500 text-white';
      case 'neutral':
        return 'bg-gray-500 text-white';
      default:
        return 'bg-gray-500 text-white';
    }
  };

  const getSentimentLabel = () => {
    if (score !== undefined) {
      return `${sentiment} (${parseFloat(score).toFixed(1)})`;
    }
    return sentiment;
  };

  if (!sentiment) return null;

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getSentimentStyle()}`}>
      {getSentimentLabel()}
    </span>
  );
};

export default SentimentBadge;