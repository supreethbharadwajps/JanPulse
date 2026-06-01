
import React, { useState, useEffect } from 'react';
import { getSocialPosts, getResponseBias } from '../../api/analytics';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { prepareEngagementData, prepareResponseBiasData } from '../../utils/chartHelpers';
import { formatNumber } from '../../utils/formatters';

const SocialStats = ({ politicianSlug }) => {
  const [socialPosts, setSocialPosts] = useState([]);
  const [responseBias, setResponseBias] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchSocialData = async () => {
      if (!politicianSlug) return;
      try {
        setLoading(true);
        const [postsResponse, biasResponse] = await Promise.all([
          getSocialPosts(politicianSlug, 10),
          getResponseBias(politicianSlug),
        ]);
        setSocialPosts(postsResponse.data);
        setResponseBias(biasResponse.data);
        setLoading(false);
      } catch (err) {
        setError('Failed to load social stats');
        setLoading(false);
      }
    };
    fetchSocialData();
  }, [politicianSlug]);

  const engagementData = prepareEngagementData(socialPosts);
  const biasData = prepareResponseBiasData(responseBias);
  const COLORS = ['#10B981', '#EF4444', '#6B7280'];

  if (loading) return (
    <div className="bg-gray-800 rounded-xl shadow-lg p-6">
      <h2 className="text-xl font-semibold mb-4">Social Media Stats</h2>
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
      </div>
    </div>
  );

  if (error) return (
    <div className="bg-gray-800 rounded-xl shadow-lg p-6">
      <h2 className="text-xl font-semibold mb-4">Social Media Stats</h2>
      <div className="text-red-400">Error: {error}</div>
    </div>
  );

  return (
    <div className="bg-gray-800 rounded-xl shadow-lg p-6">
      <h2 className="text-xl font-semibold mb-4">Social Media Stats</h2>

      <div className="flex flex-col gap-6 mb-6">
        <div>
          <h3 className="text-lg font-medium mb-3">Engagement Overview</h3>
          <div className="w-full" style={{ height: 220 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={engagementData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="name" stroke="#9CA3AF" tick={{ fontSize: 12 }} />
                <YAxis stroke="#9CA3AF" tick={{ fontSize: 12 }} width={50} tickFormatter={(v) => formatNumber(v)} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1F2937', borderColor: '#374151' }}
                  itemStyle={{ color: '#F9FAFB' }}
                  formatter={(value) => [formatNumber(value)]}
                />
                <Legend />
                <Bar dataKey="impressions" fill="#3B82F6" name="Impressions" />
                <Bar dataKey="engagements" fill="#10B981" name="Engagements" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div>
          <h3 className="text-lg font-medium mb-3">Response Sentiment</h3>
          <div style={{ height: 220 }}>
            {biasData.some(item => item.value > 0) ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={biasData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    outerRadius={75}
                    fill="#8884d8"
                    dataKey="value"
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  >
                    {biasData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: '#1F2937', borderColor: '#374151' }}
                    itemStyle={{ color: '#F9FAFB' }}
                    formatter={(value) => [formatNumber(value), 'Count']}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-gray-400">
                No response sentiment data available
              </div>
            )}
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-lg font-medium mb-3">Recent Posts</h3>
        <div className="space-y-3 max-h-48 overflow-y-auto">
          {socialPosts.length === 0 ? (
            <div className="text-gray-400 text-center py-4">No social posts data available</div>
          ) : (
            socialPosts.map((post, index) => (
              <div key={index} className="flex items-center justify-between p-3 border border-gray-700 rounded-lg">
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center mr-3 shrink-0">
                    <span className="text-white font-bold">{post.platform.charAt(0).toUpperCase()}</span>
                  </div>
                  <div>
                    <div className="font-medium capitalize">{post.platform}</div>
                    <div className="text-sm text-gray-400">
                      {new Date(post.published_at).toLocaleDateString()}
                    </div>
                  </div>
                </div>
                <div className="text-right text-sm">
                  <div className="font-medium">{formatNumber(post.impressions || 0)} impressions</div>
                  <div className="text-gray-400">
                    {formatNumber(post.likes || 0)} likes · {formatNumber(post.shares || 0)} shares
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default SocialStats;
