const db = require('../config/db');

class SentimentSnapshot {
  static async create(snapshotData) {
    const [id] = await db('sentiment_snapshots').insert(snapshotData).returning('id');
    return id;
  }

  static async findByPoliticianSlug(slug, windowType = '24h') {
    return await db('sentiment_snapshots')
      .join('politicians', 'sentiment_snapshots.politician_id', 'politicians.id')
      .where('politicians.slug', slug)
      .where('sentiment_snapshots.window_type', windowType)
      .orderBy('sentiment_snapshots.window_start', 'desc')
      .select('sentiment_snapshots.*');
  }

  static async findHistoryByPoliticianSlug(slug, windowType = '24h', limit = 30) {
    return await db('sentiment_snapshots')
      .join('politicians', 'sentiment_snapshots.politician_id', 'politicians.id')
      .where('politicians.slug', slug)
      .where('sentiment_snapshots.window_type', windowType)
      .orderBy('sentiment_snapshots.window_start', 'desc')
      .limit(limit)
      .select('sentiment_snapshots.*');
  }

  static async getCurrentByPoliticianSlug(slug) {
    const result = await db('sentiment_snapshots')
      .join('politicians', 'sentiment_snapshots.politician_id', 'politicians.id')
      .where('politicians.slug', slug)
      .where('sentiment_snapshots.window_type', '24h')
      .orderBy('sentiment_snapshots.window_start', 'desc')
      .first()
      .select('sentiment_snapshots.*');

    return result;
  }
}

module.exports = SentimentSnapshot;