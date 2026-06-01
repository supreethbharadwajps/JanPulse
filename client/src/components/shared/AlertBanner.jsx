import React from 'react';
import { AlertCircle, X } from 'lucide-react';

const AlertBanner = ({ type = 'info', message, onClose }) => {
  const getTypeStyles = () => {
    switch (type) {
      case 'error':
        return 'bg-red-900 text-red-100 border-red-700';
      case 'warning':
        return 'bg-yellow-900 text-yellow-100 border-yellow-700';
      case 'success':
        return 'bg-green-900 text-green-100 border-green-700';
      default:
        return 'bg-blue-900 text-blue-100 border-blue-700';
    }
  };

  return (
    <div className={`border-l-4 p-4 ${getTypeStyles()}`}>
      <div className="flex items-center">
        <div className="flex-shrink-0">
          <AlertCircle className="h-5 w-5" />
        </div>
        <div className="ml-3 flex-1 md:flex md:justify-between">
          <p className="text-sm">{message}</p>
          {onClose && (
            <button
              onClick={onClose}
              className="ml-4 flex-shrink-0 text-sm underline hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default AlertBanner;