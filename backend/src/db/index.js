import knex from 'knex';

const db = knex({
  client: 'sqlite3',
  connection: {
    filename: './dev.sqlite3',
  },
  useNullAsDefault: true,
});

class EmailDB {
  static async getAllEmails() {
    return db('emails').select('*').orderBy('created_at', 'desc');
  }

  static async getEmailById(id) {
    return db('emails').where('id', id).first();
  }

  static async createEmail(emailData) {
    const [id] = await db('emails').insert(emailData);
    return this.getEmailById(id);
  }

  static async updateEmail(id, emailData) {
    await db('emails').where('id', id).update(emailData);
    return this.getEmailById(id);
  }

  static async deleteEmail(id) {
    return db('emails').where('id', id).del();
  }
}

export default EmailDB;
