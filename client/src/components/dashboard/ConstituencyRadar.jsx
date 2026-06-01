import React, { useState, useEffect } from 'react';
import { getIssues } from '../../api/analytics';
import useSocket from '../../hooks/useSocket';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const ConstituencyRadar = ({ politicianSlug }) => {
  const [issuesData, setIssuesData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { socket } = useSocket(politicianSlug);

  useEffect(() => {
    const fetchIssues = async () => {
      if (!politicianSlug) return;

      try {
        setLoading(true);
        const response = await getIssues(politicianSlug);
        setIssuesData(response.data.slice(0, 10)); // Top 10 issues
        setLoading(false);
      } catch (err) {
        setError('Failed to load constituency issues');
        setLoading(false);
      }
    };

    fetchIssues();
  }, [politicianSlug]);

  useEffect(() => {
    if (!socket) return;

    // Listen for issue updates
    socket.on('issue:spike', (data) => {
      if (data.politicianSlug === politicianSlug) {
        // Update the issues data with the new spike
        setIssuesData(prev => {
          const existingIndex = prev.findIndex(issue => issue.id === data.issue.id);
          if (existingIndex >= 0) {
            const updated = [...prev];
            updated[existingIndex] = data.issue;
            return updated.sort((a, b) => b.mention_count - a.mention_count);
          } else {
            return [data.issue, ...prev.slice(0, 9)];
          }
        });
      }
    });

    return () => {
      socket.off('issue:spike');
    };
  }, [socket, politicianSlug]);

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  if (loading) {
    return (
      <div className="bg-gray-800 rounded-xl shadow-lg p-6">
        <h2 className="text-xl font-semibold mb-4">Constituency Issues</h2>
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-gray-800 rounded-xl shadow-lg p-6">
        <h2 className="text-xl font-semibold mb-4">Constituency Issues</h2>
        <div className="text-red-400">Error: {error}</div>
      </div>
    );
  }

  if (!issuesData.length) {
    return (
      <div className="bg-gray-800 rounded-xl shadow-lg p-6">
        <h2 className="text-xl font-semibold mb-4">Constituency Issues</h2>
        <div className="text-gray-400">No issues data available</div>
      </div>
    );
  }

  return (
    <div className="bg-gray-800 rounded-xl shadow-lg p-6">
      <h2 className="text-xl font-semibold mb-4">Constituency Issues</h2>
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={issuesData}
            margin={{
              top: 20,
              right: 30,
              left: 20,
              bottom: 60,
            }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis
              dataKey="issue_label"
              angle={-45}
              textAnchor="end"
              height={60}
              tick={{ fill: '#9CA3AF', fontSize: 12 }}
            />
            <YAxis
              tick={{ fill: '#9CA3AF' }}
              domain={[0, 'dataMax + 5']}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#1F2937',
                borderColor: '#374151',
                borderRadius: '0.5rem',
                color: '#F9FAFB'
              }}
              itemStyle={{ color: '#F9FAFB' }}
              labelStyle={{ color: '#3B82F6', fontWeight: 'bold' }}
            />
            <Bar dataKey="mention_count" name="Mentions">
              {issuesData.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={COLORS[index % COLORS.length]}
                  radius={[4, 4, 0, 0]}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-4 grid grid-cols-2 md:grid-cols-5 gap-2">
        {issuesData.slice(0, 5).map((issue, index) => (
          <div key={issue.id} className="flex items-center">
            <div
              className="w-3 h-3 rounded-full mr-2"
              style={{ backgroundColor: COLORS[index % COLORS.length] }}
            ></div>
            <span className="text-xs text-gray-400 truncate">{issue.issue_label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ConstituencyRadar;