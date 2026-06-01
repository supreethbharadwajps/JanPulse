const Parser = require('rss-parser');
const parser = new Parser({
  timeout: 10000,
  headers: { 'User-Agent': 'Mozilla/5.0 (compatible; JanPulse/1.0)' }
});

const NEWS_FEEDS = [
  'https://www.thehindu.com/news/national/karnataka/feeder/default.rss',
  'https://www.thehindu.com/news/national/feeder/default.rss',
  'https://indianexpress.com/section/india/feed/',
  'https://www.news18.com/rss/politics.xml',
  'https://www.livemint.com/rss/politics',
  'https://feeds.feedburner.com/ndtvnews-india-news',
  'https://scroll.in/feed',
  'https://thewire.in/feed',
];

const fetchNewsForPolitician = async (politician) => {
  const mentions = [];
  const aliases = [politician.name, ...(politician.aliases || [])].filter(Boolean);

  for (const feedUrl of NEWS_FEEDS) {
    try {
      const feed = await parser.parseURL(feedUrl);
      for (const item of feed.items) {
        const text = `${item.title || ''} ${item.contentSnippet || ''} ${item.content || ''}`.toLowerCase();
        const isRelevant = aliases.some(alias => {
          const words = alias.toLowerCase().split(' ').filter(w => w.length > 2);
          return words.length >= 2 
            ? words.every(w => text.includes(w))
            : text.includes(alias.toLowerCase());
        });

        if (isRelevant) {
          mentions.push({
            platform: 'news',
            external_id: `rss_${Buffer.from(item.link || item.title || Math.random().toString()).toString('base64').substring(0, 50)}`,
            author: feed.title || 'News',
            content: `${item.title}. ${item.contentSnippet || ''}`.substring(0, 1000),
            url: item.link || '',
            published_at: item.pubDate ? new Date(item.pubDate) : new Date(),
            engagement_count: 0,
            is_viral: false
          });
        }
      }
    } catch (err) {
      console.error(`RSS fetch error for ${feedUrl}:`, err.message);
    }
  }

  return mentions;
};

module.exports = { fetchNewsForPolitician };
