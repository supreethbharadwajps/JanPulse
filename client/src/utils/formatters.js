// Format large numbers with commas
export const formatNumber = (num) => {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M';
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'K';
  }
  return num.toString();
};

// Format dates
export const formatDate = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleDateString();
};

// Format time
export const formatTime = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

// Format datetime
export const formatDateTime = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleString([], {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

// Get sentiment label
export const getSentimentLabel = (sentiment) => {
  if (sentiment >= 70) return 'Positive';
  if (sentiment >= 40) return 'Neutral';
  return 'Negative';
};

// Get sentiment color class
export const getSentimentColor = (sentiment) => {
  if (sentiment >= 70) return 'text-green-500';
  if (sentiment >= 40) return 'text-yellow-500';
  return 'text-red-500';
};

// Get platform color class
export const getPlatformColor = (platform) => {
  switch (platform.toLowerCase()) {
    case 'twitter':
      return 'bg-blue-400';
    case 'reddit':
      return 'bg-orange-500';
    case 'news':
      return 'bg-indigo-500';
    case 'youtube':
      return 'bg-red-600';
    default:
      return 'bg-gray-500';
  }
};

// Truncate text
export const truncateText = (text, maxLength = 100) => {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
};

// Calculate percentage
export const calculatePercentage = (part, whole) => {
  if (whole === 0) return 0;
  return Math.round((part / whole) * 100);
};

// Format percentage
export const formatPercentage = (percentage) => {
  return percentage.toFixed(1) + '%';
};

// Get trend indicator
export const getTrendIndicator = (trend) => {
  if (trend > 0) return '↑';
  if (trend < 0) return '↓';
  return '→';
};

// Get trend color
export const getTrendColor = (trend) => {
  if (trend > 0) return 'text-green-500';
  if (trend < 0) return 'text-red-500';
  return 'text-gray-500';
};