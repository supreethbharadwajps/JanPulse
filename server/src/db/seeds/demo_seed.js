const fs = require('fs');
const path = require('path');

exports.seed = async function(knex) {
  const env = process.env.NODE_ENV || 'development';
  if (env !== 'development') {
    console.log('Skipping seed in non-development environment');
    return;
  }

  const politicianCount = await knex('politicians').count('* as count').first();
  if (parseInt(politicianCount.count) > 0) {
    console.log('Politicians table already has data, skipping seed');
    return;
  }

  const demoDataPath = path.join(__dirname, '..', '..', '..', 'demo_data.json');
  const demoData = JSON.parse(fs.readFileSync(demoDataPath, 'utf8'));

  await knex('politicians').insert(demoData.politicians);
  console.log(`Inserted ${demoData.politicians.length} politicians`);

  const politicians = await knex('politicians').select('id', 'slug');
  const politicianMap = {};
  politicians.forEach(p => { politicianMap[p.slug] = p.id; });

  // --- TEJASVI SURYA ---
  const tejasviData = demoData.tejasvi_surya;
  const tejasviId = politicianMap['tejasvi-surya'];

  if (tejasviData.sentiment_snapshots) {
    const snapshots = tejasviData.sentiment_snapshots.map(s => ({
      politician_id: tejasviId,
      window_start: new Date(s.date),
      window_end: new Date(new Date(s.date).setDate(new Date(s.date).getDate() + 1)),
      window_type: '24h',
      positive_count: s.positive,
      negative_count: s.negative,
      neutral_count: s.neutral,
      overall_score: s.score,
      total_mentions: s.total
    }));
    await knex('sentiment_snapshots').insert(snapshots);
    console.log(`Inserted ${snapshots.length} sentiment snapshots for Tejasvi Surya`);
  }

  if (tejasviData.mentions) {
    const mentions = tejasviData.mentions.map(m => ({
      politician_id: tejasviId,
      platform: m.platform,
      external_id: m.external_id,
      author: m.author,
      content: m.content,
      url: m.url,
      engagement_count: m.engagement_count,
      sentiment: m.sentiment,
      sentiment_score: m.sentiment_score,
      topics: m.topics,
      published_at: new Date(m.published_at),
      is_viral: m.is_viral
    }));
    await knex('mentions').insert(mentions);
    console.log(`Inserted ${mentions.length} mentions for Tejasvi Surya`);
  }

  if (tejasviData.constituency_issues) {
    const issues = tejasviData.constituency_issues.map(i => ({
      politician_id: tejasviId,
      issue_category: i.category,
      issue_label: i.label,
      mention_count: i.mention_count,
      sentiment_score: i.sentiment_score,
      is_emerging: i.is_emerging,
      first_seen: new Date('2025-04-01'),
      last_seen: new Date()
    }));
    await knex('constituency_issues').insert(issues);
    console.log(`Inserted ${issues.length} constituency issues for Tejasvi Surya`);
  }

  if (tejasviData.social_posts) {
    const posts = tejasviData.social_posts.map((p, i) => ({
      politician_id: tejasviId,
      platform: p.platform,
      external_id: `ts_post_${i}`,
      content: p.content,
      impressions: p.impressions,
      reach: p.reach,
      likes: p.likes,
      shares: p.shares,
      comments: p.comments,
      response_sentiment_positive: p.response_bias?.positive || 0,
      response_sentiment_negative: p.response_bias?.negative || 0,
      response_sentiment_neutral: p.response_bias?.neutral || 0,
      published_at: new Date(p.date)
    }));
    await knex('social_posts').insert(posts);
    console.log(`Inserted ${posts.length} social posts for Tejasvi Surya`);
  }

  // --- VIJAY TVK ---
  const vijayData = demoData.vijay_tvk;
  const vijayId = politicianMap['vijay-tvk'];

  if (vijayData.sentiment_snapshots) {
    const snapshots = vijayData.sentiment_snapshots.map(s => ({
      politician_id: vijayId,
      window_start: new Date(s.date),
      window_end: new Date(new Date(s.date).setDate(new Date(s.date).getDate() + 1)),
      window_type: '24h',
      positive_count: s.positive,
      negative_count: s.negative,
      neutral_count: s.neutral,
      overall_score: s.score,
      total_mentions: s.total
    }));
    await knex('sentiment_snapshots').insert(snapshots);
    console.log(`Inserted ${snapshots.length} sentiment snapshots for Vijay TVK`);
  }

  if (vijayData.mentions) {
    const mentions = vijayData.mentions.map(m => ({
      politician_id: vijayId,
      platform: m.platform,
      external_id: m.external_id,
      author: m.author,
      content: m.content,
      url: m.url,
      engagement_count: m.engagement_count,
      sentiment: m.sentiment,
      sentiment_score: m.sentiment_score,
      topics: m.topics,
      published_at: new Date(m.published_at),
      is_viral: m.is_viral
    }));
    await knex('mentions').insert(mentions);
    console.log(`Inserted ${mentions.length} mentions for Vijay TVK`);
  }

  if (vijayData.constituency_issues) {
    const issues = vijayData.constituency_issues.map(i => ({
      politician_id: vijayId,
      issue_category: i.category,
      issue_label: i.label,
      mention_count: i.mention_count,
      sentiment_score: i.sentiment_score,
      is_emerging: i.is_emerging,
      first_seen: new Date('2025-04-01'),
      last_seen: new Date()
    }));
    await knex('constituency_issues').insert(issues);
    console.log(`Inserted ${issues.length} constituency issues for Vijay TVK`);
  }

  if (vijayData.social_posts) {
    const posts = vijayData.social_posts.map((p, i) => ({
      politician_id: vijayId,
      platform: p.platform,
      external_id: `vj_post_${i}`,
      content: p.content,
      impressions: p.impressions,
      reach: p.reach,
      likes: p.likes,
      shares: p.shares,
      comments: p.comments,
      response_sentiment_positive: p.response_bias?.positive || 0,
      response_sentiment_negative: p.response_bias?.negative || 0,
      response_sentiment_neutral: p.response_bias?.neutral || 0,
      published_at: new Date(p.date)
    }));
    await knex('social_posts').insert(posts);
    console.log(`Inserted ${posts.length} social posts for Vijay TVK`);
  }

  console.log('Demo data seeding completed!');
};
