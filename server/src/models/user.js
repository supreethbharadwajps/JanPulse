const db = require('../config/db');
const bcrypt = require('bcryptjs');

class User {
  static async create(userData) {
    // Hash the password before storing
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(userData.password_hash, saltRounds);
    userData.password_hash = hashedPassword;

    const [id] = await db('users').insert(userData).returning('id');
    return id;
  }

  static async findByEmail(email) {
    return await db('users').where('email', email).first();
  }

  static async validatePassword(user, password) {
    return await bcrypt.compare(password, user.password_hash);
  }

  static async findPoliticiansForUser(userId) {
    return await db('politicians')
      .join('user_politicians', 'politicians.id', 'user_politicians.politician_id')
      .where('user_politicians.user_id', userId)
      .select('politicians.*');
  }

  static async addUserToPolitician(userId, politicianId, role = 'viewer') {
    return await db('user_politicians').insert({
      user_id: userId,
      politician_id: politicianId,
      role: role
    });
  }
}

module.exports = User;