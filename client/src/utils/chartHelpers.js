
export const prepareSentimentTimelineData = (history) => {
  if (!history || !Array.isArray(history)) return [];
  return history.map(item => ({
    date: new Date(item.window_start).toLocaleDateString(),
    score: parseFloat(item.overall_score) || 0,
    positive: item.positive_count,
    negative: item.negative_count,
    neutral: item.neutral_count,
  }));
};

export const prepareEngagementData = (posts) => {
  if (!posts || !Array.isArray(posts)) return [];
  // Group by platform and sum engagements
  const grouped = {};
  posts.forEach(post => {
    const platform = post.platform || 'unknown';
    if (!grouped[platform]) {
      grouped[platform] = { name: platform, impressions: 0, engagements: 0 };
    }
    grouped[platform].impressions += parseInt(post.impressions) || 0;
    grouped[platform].engagements += (parseInt(post.likes) || 0) + (parseInt(post.shares) || 0) + (parseInt(post.comments) || 0);
  });
  return Object.values(grouped);
};

export const prepareResponseBiasData = (bias) => {
  if (!bias) return [];
  return [
    { name: 'Positive', value: parseInt(bias.positive) || 0 },
    { name: 'Negative', value: parseInt(bias.negative) || 0 },
    { name: 'Neutral', value: parseInt(bias.neutral) || 0 },
  ];
};

export const prepareIssueData = (issues) => {
  if (!issues || !Array.isArray(issues)) return [];
  return issues.slice(0, 10).map(issue => ({
    name: issue.issue_label,
    mentions: issue.mention_count,
    sentiment: parseFloat(issue.sentiment_score) || 0,
  }));
};

export const prepareTopicCloudData = (topics) => {
  if (!topics || !Array.isArray(topics)) return [];
  const maxCount = Math.max(...topics.map(t => t.count));
  return topics.map(topic => ({
    text: topic.topic,
    value: topic.count,
    fontSize: 12 + (topic.count / maxCount) * 20,
  }));
};

export const prepareNationalPulseData = (topics) => {
  if (!topics || !Array.isArray(topics)) return [];
  return topics.map(topic => ({
    name: topic.topic,
    sentiment: topic.sentiment,
    volume: topic.volume,
  }));
};
