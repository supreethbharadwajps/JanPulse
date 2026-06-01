
const { Queue, Worker } = require('bullmq');
const db = require('../config/db');
const { fetchNewsForPolitician } = require('../services/rssService');
const { fetchRedditMentions } = require('../services/redditService');
const { analyzeSentiment } = require('../services/sentimentService');
//const { fetchTwitterMentions } = require('../services/twitterService');
const { fetchTwitterMentions, fetchTwitterViaRSS } = require('../services/twitterService');
const redisConnection = {
 host: process.env.REDIS_HOST,
  port: process.env.REDIS_PORT || 6379,
  password: process.env.REDIS_PASSWORD || undefined
};

// Create queue
const ingestionQueue = new Queue('ingestion', { connection: redisConnection });

// Schedule ingestion for all politicians every 30 minutes
const scheduleIngestion = async () => {
  const politicians = await db('politicians').select('*');
  for (const politician of politicians) {
    await ingestionQueue.add(
      'ingest-politician',
      { politician },
      { jobId: `ingest-${politician.slug}-${Date.now()}` }
    );
  }
  console.log(`Scheduled ingestion for ${politicians.length} politicians`);
};

// Worker that processes ingestion jobs
const worker = new Worker('ingestion', async (job) => {
  const { politician } = job.data;
  console.log(`Ingesting data for ${politician.name}...`);

  const allMentions = [];

  // Fetch from RSS news
  try {
    const newsMentions = await fetchNewsForPolitician(politician);
    allMentions.push(...newsMentions);
    console.log(`RSS: ${newsMentions.length} mentions for ${politician.name}`);
  } catch (err) {
    console.error('RSS ingestion error:', err.message);
  }

  // Fetch from Reddit
  try {
    const redditMentions = await fetchRedditMentions(politician);
    allMentions.push(...redditMentions);
    console.log(`Reddit: ${redditMentions.length} mentions for ${politician.name}`);
  } catch (err) {
    console.error('Reddit ingestion error:', err.message);
  }
// Fetch from Twitter api
//try {
  //const twitterMentions = await fetchTwitterMentions(politician);
  //allMentions.push(...twitterMentions);
  //console.log(`Twitter: ${twitterMentions.length} mentions for ${politician.name}`);
//} catch (err) {
 // console.error('Twitter ingestion error:', err.message);
//}
//nitter api
try {
  const twitterMentions = process.env.TWITTER_BEARER_TOKEN 
    ? await fetchTwitterMentions(politician)
    : await fetchTwitterViaRSS(politician);
  allMentions.push(...twitterMentions);
  console.log(`Twitter: ${twitterMentions.length} mentions for ${politician.name}`);
} catch (err) {
  console.error('Twitter ingestion error:', err.message);
}
  // Process each mention
  let inserted = 0;
  for (const mention of allMentions) {
    try {
      // Check if already exists
      const existing = await db('mentions')
        .where({ platform: mention.platform, external_id: mention.external_id })
        .first();

      if (existing) continue;

      // Analyze sentiment
      const sentiment = await analyzeSentiment(mention.content);

      // Insert mention
      await db('mentions').insert({
        politician_id: politician.id,
        platform: mention.platform,
        external_id: mention.external_id,
        author: mention.author,
        content: mention.content,
        url: mention.url,
        published_at: mention.published_at,
        engagement_count: mention.engagement_count,
        is_viral: mention.is_viral,
        sentiment: sentiment.sentiment,
        sentiment_score: sentiment.score,
        topics: sentiment.topics || []
      });

      // Emit real-time event
      if (global.socketUtils) {
        global.socketUtils.emitToPolitician(politician.slug, 'mention:new', {
          politicianSlug: politician.slug,
          mention: { ...mention, sentiment: sentiment.sentiment, sentiment_score: sentiment.score }
        });
      }

      inserted++;
    } catch (err) {
      console.error('Mention insert error:', err.message);
    }
  }

  console.log(`Inserted ${inserted} new mentions for ${politician.name}`);
  return { inserted };

}, { connection: redisConnection });

worker.on('completed', (job) => {
  console.log(`Ingestion job ${job.id} completed`);
});

worker.on('failed', (job, err) => {
  console.error(`Ingestion job ${job.id} failed:`, err.message);
});

module.exports = { ingestionQueue, scheduleIngestion };
