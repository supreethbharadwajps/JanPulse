const db = require('../config/db');

class Politician {
 static async create(politicianData) {
  const [result] = await db('politicians').insert(politicianData).returning('id');
  return typeof result === 'object' ? result.id : result;
}
  static async findBySlug(slug) {
    return await db('politicians').where('slug', slug).first();
  }

  static async findAll() {
    return await db('politicians').select('*');
  }

  static async update(slug, updateData) {
    return await db('politicians').where('slug', slug).update(updateData);
  }

  static async delete(slug) {
    return await db('politicians').where('slug', slug).del();
  }
}

module.exports = Politician;