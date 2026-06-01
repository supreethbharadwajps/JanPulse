const axios = require('axios');

const fetchTwitterMentions = async (politician) => {
  if (!process.env.TWITTER_BEARER_TOKEN) {
    console.log('Twitter bearer token not configured, skipping');
    return [];
  }

  const mentions = [];
  const searchTerms = [politician.name, ...(politician.aliases || [])].slice(0, 2).filter(Boolean);

  for (const term of searchTerms) {
    try {
      const response = await axios.get(
        'https://api.twitter.com/2/tweets/search/recent',
        {
          params: {
            query: `"${term}" lang:en OR lang:hi OR lang:kn OR lang:ta -is:retweet`,
            max_results: 20,
            'tweet.fields': 'created_at,public_metrics,author_id,text',
            'user.fields': 'username,name',
            expansions: 'author_id'
          },
          headers: {
            Authorization: `Bearer ${process.env.TWITTER_BEARER_TOKEN}`
          }
        }
      );

      const tweets = response.data.data || [];
      const users = {};
      if (response.data.includes?.users) {
        response.data.includes.users.forEach(u => { users[u.id] = u; });
      }

      for (const tweet of tweets) {
        const author = users[tweet.author_id];
        const metrics = tweet.public_metrics || {};
        const engagement = (metrics.like_count || 0) + (metrics.retweet_count || 0) + (metrics.reply_count || 0);

        mentions.push({
          platform: 'twitter',
          external_id: `twitter_${tweet.id}`,
          author: author ? `@${author.username}` : 'twitter_user',
          content: tweet.text.substring(0, 1000),
          url: `https://twitter.com/i/web/status/${tweet.id}`,
          published_at: new Date(tweet.created_at),
          engagement_count: engagement,
          is_viral: engagement > 1000
        });
      }

      console.log(`Twitter: ${tweets.length} tweets for "${term}"`);
    } catch (err) {
      if (err.response?.status === 429) {
        console.error('Twitter rate limit hit, skipping');
      } else {
        console.error(`Twitter fetch error for ${term}:`, err.message);
      }
    }
  }

  return mentions;
};

module.exports = { fetchTwitterMentions };

const fetchTwitterViaRSS = async (politician) => {
  const Parser = require('rss-parser');
  const parser = new Parser({ timeout: 10000 });
  const mentions = [];
  
  // Public Nitter instances
  const NITTER_INSTANCES = [
    'https://nitter.net',
    'https://nitter.privacydev.net',
    'https://nitter.poast.org'
  ];

  const searchTerms = [politician.name, ...(politician.aliases || [])].slice(0, 2).filter(Boolean);

  for (const instance of NITTER_INSTANCES) {
    for (const term of searchTerms) {
      try {
        const encodedTerm = encodeURIComponent(term);
        const feedUrl = `${instance}/search/rss?q=${encodedTerm}&f=tweets`;
        const feed = await parser.parseURL(feedUrl);

        for (const item of feed.items) {
          mentions.push({
            platform: 'twitter',
            external_id: `nitter_${Buffer.from(item.link || item.title || Math.random().toString()).toString('base64').substring(0, 50)}`,
            author: item.author || 'twitter_user',
            content: (item.title || '').substring(0, 1000),
            url: item.link || '',
            published_at: item.pubDate ? new Date(item.pubDate) : new Date(),
            engagement_count: 0,
            is_viral: false
          });
        }
        console.log(`Nitter: ${feed.items.length} tweets for "${term}" via ${instance}`);
        break; // Use first working instance
      } catch (err) {
        console.error(`Nitter error for ${instance}:`, err.message);
      }
    }
  }

  return mentions;
};

module.exports = { fetchTwitterMentions, fetchTwitterViaRSS };
