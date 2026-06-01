import React from 'react';

const PlatformBadge = ({ platform }) => {
  const getPlatformStyle = () => {
    switch (platform.toLowerCase()) {
      case 'twitter':
        return 'bg-blue-400 text-white';
      case 'reddit':
        return 'bg-orange-500 text-white';
      case 'news':
        return 'bg-indigo-500 text-white';
      case 'youtube':
        return 'bg-red-600 text-white';
      default:
        return 'bg-gray-500 text-white';
    }
  };

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getPlatformStyle()}`}>
      {platform}
    </span>
  );
};

export default PlatformBadge;