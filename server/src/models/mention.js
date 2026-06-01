const db = require('../config/db');

class Mention {
  static async create(mentionData) {
    const [id] = await db('mentions').insert(mentionData).returning('id');
    return id;
  }

  static async findByPoliticianSlug(slug, options = {}) {
    const { page = 1, limit = 20, platform, sentiment, from, to } = options;
    const offset = (page - 1) * limit;

    let query = db('mentions')
      .join('politicians', 'mentions.politician_id', 'politicians.id')
      .where('politicians.slug', slug)
      .orderBy('mentions.published_at', 'desc')
      .limit(limit)
      .offset(offset);

    if (platform) {
      query = query.where('mentions.platform', platform);
    }

    if (sentiment) {
      query = query.where('mentions.sentiment', sentiment);
    }

    if (from) {
      query = query.where('mentions.published_at', '>=', from);
    }

    if (to) {
      query = query.where('mentions.published_at', '<=', to);
    }

    return await query.select('mentions.*');
  }

  static async findViralByPoliticianSlug(slug, limit = 10) {
    return await db('mentions')
      .join('politicians', 'mentions.politician_id', 'politicians.id')
      .where('politicians.slug', slug)
      .where('mentions.is_viral', true)
      .orderBy('mentions.published_at', 'desc')
      .limit(limit)
      .select('mentions.*');
  }

  static async countByPoliticianSlug(slug) {
    const result = await db('mentions')
      .join('politicians', 'mentions.politician_id', 'politicians.id')
      .where('politicians.slug', slug)
      .count('* as count')
      .first();

    return parseInt(result.count);
  }
}

module.exports = Mention;