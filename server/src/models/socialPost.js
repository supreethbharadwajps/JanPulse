const db = require('../config/db');

class SocialPost {
  static async create(postData) {
    const [id] = await db('social_posts').insert(postData).returning('id');
    return id;
  }

  static async findByPoliticianSlug(slug, options = {}) {
    const { limit = 20 } = options;

    return await db('social_posts')
      .join('politicians', 'social_posts.politician_id', 'politicians.id')
      .where('politicians.slug', slug)
      .orderBy('social_posts.published_at', 'desc')
      .limit(limit)
      .select('social_posts.*');
  }

  static async findTopByPoliticianSlug(slug, limit = 10) {
    return await db('social_posts')
      .join('politicians', 'social_posts.politician_id', 'politicians.id')
      .where('politicians.slug', slug)
      .orderBy('social_posts.impressions', 'desc')
      .limit(limit)
      .select('social_posts.*');
  }

  static async getResponseBiasByPoliticianSlug(slug) {
    const result = await db('social_posts')
      .join('politicians', 'social_posts.politician_id', 'politicians.id')
      .where('politicians.slug', slug)
      .sum('response_sentiment_positive as positive')
      .sum('response_sentiment_negative as negative')
      .sum('response_sentiment_neutral as neutral')
      .first();

    return result;
  }
}

module.exports = SocialPost;