import React from 'react';
import { Link } from 'react-router-dom';

const PoliticianSwitcher = ({ politicians, currentPolitician, onPoliticianChange }) => {
  return (
    <div className="flex items-center space-x-4">
      <div className="relative">
        <select
          value={currentPolitician?.slug || ''}
          onChange={(e) => onPoliticianChange(e.target.value)}
          className="appearance-none bg-gray-800 border border-gray-700 text-white py-2 pl-3 pr-10 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          {politicians.map((politician) => (
            <option key={politician.slug} value={politician.slug}>
              {politician.name}
            </option>
          ))}
        </select>
        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-400">
          <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
            <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
          </svg>
        </div>
      </div>
      <Link
        to="/profile"
        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm flex items-center"
      >
        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
        </svg>
        Add Profile
      </Link>
    </div>
  );
};

export default PoliticianSwitcher;