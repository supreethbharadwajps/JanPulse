const Parser = require('rss-parser');
const parser = new Parser({
  timeout: 10000,
  headers: { 'User-Agent': 'Mozilla/5.0 (compatible; JanPulse/1.0)' }
});

const POLITICAL_SUBREDDITS = [
  'india',
  'IndiaSpeaks', 
  'indianpolitics',
  'bangalore',
  'karnataka',
  'tamilnadu',
  'Chennai',
  'mumbai',
  'delhi',
  'hyderabad',
  'IndiaDiscussion',
  'unitedstatesofindia'
];

const fetchRedditMentions = async (politician) => {
  const mentions = [];
  const searchTerms = [politician.name, ...(politician.aliases || [])].slice(0, 2).filter(Boolean);

  for (const subreddit of POLITICAL_SUBREDDITS) {
    for (const term of searchTerms) {
      try {
        const encodedTerm = encodeURIComponent(term);
        const feedUrl = `https://www.reddit.com/r/${subreddit}/search/.rss?q=${encodedTerm}&restrict_sr=1&sort=new&limit=10`;
        
        const feed = await parser.parseURL(feedUrl);
        
        for (const item of feed.items) {
          const titleLower = (item.title || '').toLowerCase();
          const nameLower = politician.name.toLowerCase();
          
          // Must have politician name in title
          const nameWords = nameLower.split(' ').filter(w => w.length > 2);
          const titleHasName = nameWords.filter(w => titleLower.includes(w)).length >= 2;
          
          if (!titleHasName) continue;

          const externalId = `reddit_${Buffer.from(item.link || item.title || Math.random().toString()).toString('base64').substring(0, 50)}`;
          
          // Avoid duplicates
          if (mentions.find(m => m.external_id === externalId)) continue;

          mentions.push({
            platform: 'reddit',
            external_id: externalId,
            author: item.author || 'reddit_user',
            content: `${item.title || ''}. ${item.contentSnippet || ''}`.substring(0, 1000),
            url: item.link || '',
            published_at: item.pubDate ? new Date(item.pubDate) : new Date(),
            engagement_count: 0,
            is_viral: false
          });
        }
      } catch (err) {
        // Silently skip failed subreddits
      }
    }
  }

  console.log(`Reddit: found ${mentions.length} relevant results for ${politician.name}`);
  return mentions;
};

module.exports = { fetchRedditMentions };
