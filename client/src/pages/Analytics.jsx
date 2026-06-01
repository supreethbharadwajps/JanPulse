import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../contexts/AppContext';
import { useAuth } from '../hooks/useAuth';
import { useNotificationHook } from '../hooks/useNotification';
import PoliticianSwitcher from '../components/shared/PoliticianSwitcher';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend, PieChart, Pie, Cell, AreaChart, Area
} from 'recharts';
import { getSentimentHistory, getSentimentBreakdown } from '../api/analytics';
import apiClient from '../api/client';

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];
const PLATFORM_COLORS = {
  twitter: '#1DA1F2',
  reddit: '#FF4500',
  news: '#10B981',
  youtube: '#FF0000',
};

const formatNumber = (n) => {
  if (n >= 1000000) return `${(n/1000000).toFixed(1)}M`;
  if (n >= 1000) return `${(n/1000).toFixed(1)}K`;
  return n;
};

const StatCard = ({ title, value, change, color = 'blue', subtitle }) => (
  <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
    <p className="text-gray-400 text-sm font-medium mb-1">{title}</p>
    <p className={`text-3xl font-bold text-${color}-400 mb-1`}>{value}</p>
    {subtitle && <p className="text-gray-500 text-xs">{subtitle}</p>}
    {change !== undefined && (
      <p className={`text-sm mt-2 ${change >= 0 ? 'text-green-400' : 'text-red-400'}`}>
        {change >= 0 ? '↑' : '↓'} {Math.abs(change)}% vs last period
      </p>
    )}
  </div>
);

const Analytics = () => {
  const navigate = useNavigate();
  const { isAuthenticated, politicians, currentPolitician, setCurrentPolitician } = useAppContext();
  const { loading: authLoading } = useAuth();
  const { showSuccess, showError } = useNotificationHook();
  const [timeRange, setTimeRange] = useState('30');
  const [sentimentHistory, setSentimentHistory] = useState([]);
  const [breakdown, setBreakdown] = useState(null);
  const [mentions, setMentions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) navigate('/login');
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    if (isAuthenticated && politicians.length > 0 && !currentPolitician) {
      setCurrentPolitician(politicians[0]);
    }
  }, [isAuthenticated, politicians, currentPolitician, setCurrentPolitician]);

  useEffect(() => {
    if (!currentPolitician) return;
    fetchAnalyticsData();
  }, [currentPolitician, timeRange]);

  const fetchAnalyticsData = async () => {
    if (!currentPolitician) return;
    setLoading(true);
    try {
      const [historyRes, breakdownRes, mentionsRes] = await Promise.all([
        getSentimentHistory(currentPolitician.slug, '24h', parseInt(timeRange)),
        getSentimentBreakdown(currentPolitician.slug),
        apiClient.get(`/politicians/${currentPolitician.slug}/mentions?limit=100`)
      ]);
      setSentimentHistory(historyRes.data || []);
      setBreakdown(breakdownRes.data || {});
      setMentions(mentionsRes.data?.data || []);
    } catch (err) {
      showError('Failed to load analytics data');
    } finally {
      setLoading(false);
    }
  };

  const handlePoliticianChange = (slug) => {
    const politician = politicians.find(p => p.slug === slug);
    if (politician) {
      setCurrentPolitician(politician);
      showSuccess(`Switched to ${politician.name}`);
    }
  };

  const sentimentChartData = sentimentHistory.map(item => ({
    date: new Date(item.window_start).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    score: parseFloat(item.overall_score) || 0,
    positive: item.positive_count || 0,
    negative: item.negative_count || 0,
    neutral: item.neutral_count || 0,
    total: item.total_mentions || 0,
  }));

  const platformData = breakdown ? Object.entries(breakdown).map(([platform, data]) => ({
    name: platform.charAt(0).toUpperCase() + platform.slice(1),
    score: parseFloat(data.score) || 0,
    volume: data.volume || 0,
  })) : [];

  const mentionsByPlatform = mentions.reduce((acc, m) => {
    acc[m.platform] = (acc[m.platform] || 0) + 1;
    return acc;
  }, {});

  const platformPieData = Object.entries(mentionsByPlatform).map(([platform, count]) => ({
    name: platform.charAt(0).toUpperCase() + platform.slice(1),
    value: count,
  }));

  const viralMentions = mentions.filter(m => m.is_viral);
  const avgSentiment = sentimentHistory.length > 0
    ? (sentimentHistory.reduce((a, b) => a + parseFloat(b.overall_score || 0), 0) / sentimentHistory.length).toFixed(1)
    : 0;
  const totalMentions = sentimentHistory.reduce((a, b) => a + (b.total_mentions || 0), 0);
  const latestScore = sentimentHistory.length > 0
    ? parseFloat(sentimentHistory[sentimentHistory.length - 1]?.overall_score || 0).toFixed(1)
    : 0;
  const sentimentChange = sentimentHistory.length > 1
    ? ((parseFloat(sentimentHistory[sentimentHistory.length-1]?.overall_score) - parseFloat(sentimentHistory[0]?.overall_score)) / parseFloat(sentimentHistory[0]?.overall_score) * 100).toFixed(1)
    : 0;

  return (
    <div className="flex h-screen bg-gray-900 text-white">
      <div className="fixed inset-y-0 left-0 z-40 w-64 bg-gray-800 hidden md:block">
        <div className="flex items-center justify-center h-16 border-b border-gray-700">
          <h1 className="text-xl font-bold flex items-center">
            <span className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center mr-2">JP</span>
            JanPulse
          </h1>
        </div>
        <nav className="mt-5 px-2">
          <a href="/dashboard" className="flex items-center px-4 py-3 text-sm font-medium text-gray-300 rounded-lg hover:bg-gray-700">
            <svg className="mr-3 h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>
            Dashboard
          </a>
          <a href="/analytics" className="flex items-center px-4 py-3 text-sm font-medium text-white bg-gray-900 rounded-lg mt-1">
            <svg className="mr-3 h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
            Analytics
          </a>
          <a href="/politicians" className="flex items-center px-4 py-3 text-sm font-medium text-gray-300 rounded-lg hover:bg-gray-700 mt-1">
            <svg className="mr-3 h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
            Politicians
          </a>
          <a href={`/tv/${currentPolitician?.slug || ''}`} className="flex items-center px-4 py-3 text-sm font-medium text-gray-300 rounded-lg hover:bg-gray-700 mt-1">
            <svg className="mr-3 h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
            TV Mode
          </a>
          <a href="/settings" className="flex items-center px-4 py-3 text-sm font-medium text-gray-300 rounded-lg hover:bg-gray-700 mt-1">
            <svg className="mr-3 h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
            Settings
          </a>
        </nav>
      </div>

      <div className="flex-1 flex flex-col md:ml-64">
        <header className="bg-gray-800 border-b border-gray-700">
          <div className="container mx-auto px-4 py-4 flex justify-between items-center">
            <h1 className="text-2xl font-bold hidden md:block">Analytics</h1>
            <div className="flex items-center gap-4">
              <select value={timeRange} onChange={(e) => setTimeRange(e.target.value)} className="bg-gray-700 text-white px-3 py-2 rounded-lg text-sm border border-gray-600">
                <option value="7">Last 7 days</option>
                <option value="14">Last 14 days</option>
                <option value="30">Last 30 days</option>
                <option value="60">Last 60 days</option>
              </select>
              <PoliticianSwitcher politicians={politicians} currentPolitician={currentPolitician} onPoliticianChange={handlePoliticianChange} />
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 md:p-8">
          {!currentPolitician ? (
            <div className="text-center py-20 text-gray-400">Select a politician to view analytics</div>
          ) : loading ? (
            <div className="flex justify-center items-center h-64">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-500"></div>
            </div>
          ) : (
            <>
              <div className="mb-8">
                <h2 className="text-2xl font-bold">{currentPolitician.name}</h2>
                <p className="text-gray-400">{currentPolitician.position} • {currentPolitician.party} • {currentPolitician.constituency}, {currentPolitician.state}</p>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                <StatCard title="Current Sentiment" value={`${latestScore}%`} change={parseFloat(sentimentChange)} color="blue" subtitle="Overall score" />
                <StatCard title="Avg Sentiment" value={`${avgSentiment}%`} color="green" subtitle={`Over ${timeRange} days`} />
                <StatCard title="Total Mentions" value={formatNumber(totalMentions)} color="yellow" subtitle={`Over ${timeRange} days`} />
                <StatCard title="Viral Alerts" value={viralMentions.length} color="red" subtitle="High engagement posts" />
              </div>

              <div className="bg-gray-800 rounded-xl p-6 border border-gray-700 mb-6">
                <h3 className="text-lg font-semibold mb-4">Sentiment Trend</h3>
                {sentimentChartData.length > 0 ? (
                  <div style={{ height: 280 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={sentimentChartData}>
                        <defs>
                          <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3}/>
                            <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                        <XAxis dataKey="date" stroke="#9CA3AF" tick={{ fontSize: 11 }} />
                        <YAxis stroke="#9CA3AF" tick={{ fontSize: 11 }} domain={[0, 100]} />
                        <Tooltip contentStyle={{ backgroundColor: '#1F2937', borderColor: '#374151' }} itemStyle={{ color: '#F9FAFB' }} />
                        <Legend />
                        <Area type="monotone" dataKey="score" stroke="#3B82F6" fill="url(#scoreGrad)" name="Sentiment Score" strokeWidth={2} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="flex items-center justify-center h-40 text-gray-400">No sentiment history available</div>
                )}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
                  <h3 className="text-lg font-semibold mb-4">Mention Volume</h3>
                  <div style={{ height: 240 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={sentimentChartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                        <XAxis dataKey="date" stroke="#9CA3AF" tick={{ fontSize: 10 }} />
                        <YAxis stroke="#9CA3AF" tick={{ fontSize: 11 }} />
                        <Tooltip contentStyle={{ backgroundColor: '#1F2937', borderColor: '#374151' }} itemStyle={{ color: '#F9FAFB' }} />
                        <Legend />
                        <Bar dataKey="positive" fill="#10B981" name="Positive" stackId="a" />
                        <Bar dataKey="neutral" fill="#6B7280" name="Neutral" stackId="a" />
                        <Bar dataKey="negative" fill="#EF4444" name="Negative" stackId="a" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
                  <h3 className="text-lg font-semibold mb-4">Mentions by Platform</h3>
                  <div style={{ height: 240 }}>
                    {platformPieData.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie data={platformPieData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, percent }) => `${name}: ${(percent*100).toFixed(0)}%`}>
                            {platformPieData.map((entry, index) => (
                              <Cell key={index} fill={PLATFORM_COLORS[entry.name.toLowerCase()] || COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip contentStyle={{ backgroundColor: '#1F2937', borderColor: '#374151' }} itemStyle={{ color: '#F9FAFB' }} />
                          <Legend />
                        </PieChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="flex items-center justify-center h-full text-gray-400">No mention data</div>
                    )}
                  </div>
                </div>
              </div>

              {platformData.length > 0 && (
                <div className="bg-gray-800 rounded-xl p-6 border border-gray-700 mb-6">
                  <h3 className="text-lg font-semibold mb-4">Sentiment by Platform</h3>
                  <div style={{ height: 220 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={platformData} layout="vertical">
                        <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                        <XAxis type="number" domain={[0, 100]} stroke="#9CA3AF" tick={{ fontSize: 11 }} />
                        <YAxis type="category" dataKey="name" stroke="#9CA3AF" tick={{ fontSize: 12 }} width={70} />
                        <Tooltip contentStyle={{ backgroundColor: '#1F2937', borderColor: '#374151' }} itemStyle={{ color: '#F9FAFB' }} formatter={(v) => [`${v}%`, 'Sentiment Score']} />
                        <Bar dataKey="score" fill="#3B82F6" name="Sentiment Score" radius={[0, 4, 4, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}

              <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
                <h3 className="text-lg font-semibold mb-4">Top Viral Mentions</h3>
                {viralMentions.length > 0 ? (
                  <div className="space-y-3">
                    {viralMentions.slice(0, 5).map((mention, i) => (
                      <div key={i} className="flex items-start gap-3 p-3 border border-gray-700 rounded-lg">
                        <div className={`w-2 h-2 rounded-full mt-2 shrink-0 ${mention.sentiment === 'positive' ? 'bg-green-400' : mention.sentiment === 'negative' ? 'bg-red-400' : 'bg-gray-400'}`} />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-gray-200 line-clamp-2">{mention.content}</p>
                          <div className="flex items-center gap-3 mt-1">
                            <span className="text-xs text-gray-400 capitalize">{mention.platform}</span>
                            <span className="text-xs text-gray-400">{mention.author}</span>
                            <span className="text-xs text-blue-400">{formatNumber(mention.engagement_count)} engagements</span>
                          </div>
                        </div>
                        {mention.url && (
                          <a href={mention.url} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:text-blue-300 shrink-0">
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-gray-400 text-center py-8">No viral mentions in this period</div>
                )}
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
};

export default Analytics;