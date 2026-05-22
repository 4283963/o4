import { BaseRepository } from './base.repository';
import { User } from '../types';

export class UserRepository extends BaseRepository<User> {
  protected tableName = 'users';

  findByPhone(phone: string): User | undefined {
    const stmt = this.query('SELECT * FROM users WHERE phone = ?');
    return stmt.get(phone) as User | undefined;
  }
}

export const userRepository = new UserRepository();
