import { db } from '../config/database';
import { RunResult, Statement } from 'better-sqlite3';

export abstract class BaseRepository<T> {
  protected abstract tableName: string;

  protected query(sql: string, params: unknown[] = []): Statement {
    return db.prepare(sql);
  }

  findById(id: number): T | undefined {
    const stmt = this.query(`SELECT * FROM ${this.tableName} WHERE id = ?`);
    return stmt.get(id) as T | undefined;
  }

  findAll(): T[] {
    const stmt = this.query(`SELECT * FROM ${this.tableName}`);
    return stmt.all() as T[];
  }

  create(data: Partial<T>): number {
    const keys = Object.keys(data);
    const values = Object.values(data);
    const placeholders = keys.map(() => '?').join(', ');
    const stmt = this.query(
      `INSERT INTO ${this.tableName} (${keys.join(', ')}) VALUES (${placeholders})`
    );
    const result = stmt.run(...values) as RunResult;
    return result.lastInsertRowid as number;
  }

  update(id: number, data: Partial<T>): boolean {
    const keys = Object.keys(data);
    const values = Object.values(data);
    const setClause = keys.map((key) => `${key} = ?`).join(', ');
    const stmt = this.query(
      `UPDATE ${this.tableName} SET ${setClause}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`
    );
    const result = stmt.run(...values, id) as RunResult;
    return result.changes > 0;
  }

  delete(id: number): boolean {
    const stmt = this.query(`DELETE FROM ${this.tableName} WHERE id = ?`);
    const result = stmt.run(id) as RunResult;
    return result.changes > 0;
  }

  count(): number {
    const stmt = this.query(`SELECT COUNT(*) as count FROM ${this.tableName}`);
    const result = stmt.get() as { count: number };
    return result.count;
  }
}
