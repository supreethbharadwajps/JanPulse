const db = require('../config/db');

class ConstituencyIssue {
  static async create(issueData) {
    const [id] = await db('constituency_issues').insert(issueData).returning('id');
    return id;
  }

  static async findByPoliticianSlug(slug) {
    return await db('constituency_issues')
      .join('politicians', 'constituency_issues.politician_id', 'politicians.id')
      .where('politicians.slug', slug)
      .orderBy('constituency_issues.mention_count', 'desc')
      .select('constituency_issues.*');
  }

  static async findEmergingByPoliticianSlug(slug) {
    return await db('constituency_issues')
      .join('politicians', 'constituency_issues.politician_id', 'politicians.id')
      .where('politicians.slug', slug)
      .where('constituency_issues.is_emerging', true)
      .orderBy('constituency_issues.last_seen', 'desc')
      .select('constituency_issues.*');
  }
}

module.exports = ConstituencyIssue;