import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../contexts/AppContext';
import { useNotificationHook } from '../hooks/useNotification';
import { useAuth } from '../hooks/useAuth';
import PoliticianSwitcher from '../components/shared/PoliticianSwitcher';
import MentionFeed from '../components/dashboard/MentionFeed';
import SentimentGauge from '../components/dashboard/SentimentGauge';
import ConstituencyRadar from '../components/dashboard/ConstituencyRadar';
import ViralTracker from '../components/dashboard/ViralTracker';
import SocialStats from '../components/dashboard/SocialStats';
import NationalPulse from '../components/dashboard/NationalPulse';
import TopicCloud from '../components/dashboard/TopicCloud';
import OppositionComparison from '../components/dashboard/OppositionComparison';

const Dashboard = () => {
  const navigate = useNavigate();
  const { isAuthenticated, politicians, currentPolitician, setCurrentPolitician } = useAppContext();
  const { loading } = useAuth();
  const { showSuccess, showError } = useNotificationHook();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    // Check if user is authenticated
    if (!isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);

  const handlePoliticianChange = (slug) => {
    const politician = politicians.find(p => p.slug === slug);
    if (politician) {
      setCurrentPolitician(politician);
      showSuccess(`Switched to ${politician.name}`);
    } else {
      showError('Politician not found');
    }
  };

  // Set the first politician as current by default if none is selected
  useEffect(() => {
    if (isAuthenticated && politicians.length > 0 && !currentPolitician) {
      setCurrentPolitician(politicians[0]);
      showSuccess(`Loaded ${politicians[0].name}`);
    }
  }, [isAuthenticated, politicians, currentPolitician, setCurrentPolitician, showSuccess]);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  return (
    <div className="flex h-screen bg-gray-900 text-white">
      {/* Mobile sidebar toggle */}
      <div className="md:hidden fixed top-4 left-4 z-50">
        <button
          onClick={toggleSidebar}
          className="p-2 rounded-md text-gray-400 hover:text-white focus:outline-none"
        >
          <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      </div>

      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-40 w-64 bg-gray-800 transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 transition-transform duration-300 ease-in-out`}>
        <div className="flex items-center justify-center h-16 border-b border-gray-700">
          <h1 className="text-xl font-bold flex items-center">
            <span className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center mr-2">JP</span>
            JanPulse
          </h1>
        </div>
        <nav className="mt-5 px-2">
          <a href="#" className="flex items-center px-4 py-3 text-sm font-medium text-white bg-gray-900 rounded-lg">
            <svg className="mr-3 h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
            Dashboard
          </a>
          <a href="/analytics" className="mt-1 flex items-center px-4 py-3 text-sm font-medium text-gray-300 rounded-lg hover:bg-gray-700 hover:text-white">
            <svg className="mr-3 h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
            Analytics
          </a>
          <a href="/politicians" className="mt-1 flex items-center px-4 py-3 text-sm font-medium text-gray-300 rounded-lg hover:bg-gray-700 hover:text-white">
            <svg className="mr-3 h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            Politicians
          </a>
          <a href={`/tv/${currentPolitician?.slug || 'tejasvi-surya'}`} className="mt-1 flex items-center px-4 py-3 text-sm font-medium text-gray-300 rounded-lg hover:bg-gray-700 hover:text-white">
            <svg className="mr-3 h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
            TV Mode
          </a>
          <a href="/settings" className="mt-1 flex items-center px-4 py-3 text-sm font-medium text-gray-300 rounded-lg hover:bg-gray-700 hover:text-white">
            <svg className="mr-3 h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            Settings
          </a>
        </nav>
        <div className="absolute bottom-0 w-full p-4 border-t border-gray-700">
          <button
            onClick={() => navigate('/profile')}
            className="w-full flex items-center justify-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            <svg className="mr-2 h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            Add Politician
          </button>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col md:ml-64">
        {/* Header */}
        <header className="bg-gray-800 border-b border-gray-700">
          <div className="container mx-auto px-4 py-4 flex justify-between items-center">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold hidden md:block">JanPulse Dashboard</h1>
            </div>
            <PoliticianSwitcher
              politicians={politicians}
              currentPolitician={currentPolitician}
              onPoliticianChange={handlePoliticianChange}
            />
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 md:p-8">
          {currentPolitician ? (
            <div>
              <div className="mb-8">
                <h2 className="text-2xl md:text-3xl font-bold">{currentPolitician.name}</h2>
                <p className="text-gray-400">
                  {currentPolitician.position} • {currentPolitician.party} • {currentPolitician.constituency}, {currentPolitician.state}
                </p>
              </div>

              {/* Key Metrics Row */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 mb-6 md:mb-8">
                <SentimentGauge politicianSlug={currentPolitician.slug} />
                <ViralTracker politicianSlug={currentPolitician.slug} />
                <SocialStats politicianSlug={currentPolitician.slug} />
              </div>

              {/* Main Content */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6 mb-6 md:mb-8">
                <MentionFeed politicianSlug={currentPolitician.slug} />
                <ConstituencyRadar politicianSlug={currentPolitician.slug} />
              </div>

              {/* Additional Sections */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6 mb-6 md:mb-8">
                <NationalPulse />
                <TopicCloud politicianSlug={currentPolitician.slug} />
              </div>

              <div className="grid grid-cols-1 gap-4 md:gap-6">
                <OppositionComparison politicianSlug={currentPolitician.slug} />
              </div>
            </div>
          ) : (
            <div className="text-center py-20">
              <h2 className="text-2xl font-bold mb-4">No Politicians Found</h2>
              <p className="text-gray-400 mb-6">
                You don't have access to any politician profiles yet.
              </p>
              <button
                onClick={() => navigate('/profile')}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition flex items-center mx-auto"
              >
                <svg className="mr-2 h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                Create New Profile
              </button>
            </div>
          )}
        </main>
      </div>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black bg-opacity-50 md:hidden"
          onClick={toggleSidebar}
        ></div>
      )}
    </div>
  );
};

export default Dashboard;