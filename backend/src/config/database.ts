import Database from 'better-sqlite3';
import type { Database as DatabaseType } from 'better-sqlite3';
import path from 'path';
import bcrypt from 'bcryptjs';
import { logger } from '../utils';

const dbPath = path.join(__dirname, '../../data/database.db');

export const db: DatabaseType = new Database(dbPath);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

export function initDatabase(): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      phone TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      password TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('agent', 'dealer', 'admin')),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS transfer_templates (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      code TEXT UNIQUE NOT NULL,
      type TEXT NOT NULL CHECK(type IN ('local', 'outbound', 'inherit', 'gift')),
      description TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS template_steps (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      template_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      description TEXT,
      sort_order INTEGER NOT NULL,
      requires_evidence INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (template_id) REFERENCES transfer_templates(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS transfer_orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_no TEXT UNIQUE NOT NULL,
      template_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      vehicle_plate TEXT NOT NULL,
      owner_name TEXT NOT NULL,
      buyer_name TEXT NOT NULL,
      buyer_id_card TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'in_progress' CHECK(status IN ('in_progress', 'completed', 'cancelled')),
      progress INTEGER DEFAULT 0,
      remark TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (template_id) REFERENCES transfer_templates(id),
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS transfer_steps (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      transfer_id INTEGER NOT NULL,
      template_step_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      description TEXT,
      sort_order INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'in_progress', 'completed', 'skipped')),
      requires_evidence INTEGER DEFAULT 0,
      completed_at DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (transfer_id) REFERENCES transfer_orders(id) ON DELETE CASCADE,
      FOREIGN KEY (template_step_id) REFERENCES template_steps(id)
    );

    CREATE TABLE IF NOT EXISTS evidences (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      transfer_id INTEGER NOT NULL,
      transfer_step_id INTEGER NOT NULL,
      file_name TEXT NOT NULL,
      file_path TEXT NOT NULL,
      thumbnail_path TEXT NOT NULL,
      file_size INTEGER NOT NULL,
      mime_type TEXT NOT NULL,
      uploaded_by INTEGER NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (transfer_id) REFERENCES transfer_orders(id) ON DELETE CASCADE,
      FOREIGN KEY (transfer_step_id) REFERENCES transfer_steps(id) ON DELETE CASCADE,
      FOREIGN KEY (uploaded_by) REFERENCES users(id)
    );

    CREATE INDEX IF NOT EXISTS idx_transfer_orders_user_id ON transfer_orders(user_id);
    CREATE INDEX IF NOT EXISTS idx_transfer_orders_status ON transfer_orders(status);
    CREATE INDEX IF NOT EXISTS idx_transfer_steps_transfer_id ON transfer_steps(transfer_id);
    CREATE INDEX IF NOT EXISTS idx_evidences_transfer_step_id ON evidences(transfer_step_id);
  `);

  const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get() as { count: number };
  if (userCount.count === 0) {
    logger.info('初始化测试用户数据...');
    const hashedPassword = bcrypt.hashSync('123456', 10);
    
    const insertUser = db.prepare(`
      INSERT INTO users (phone, name, password, role) VALUES (?, ?, ?, ?)
    `);

    const users = [
      { phone: '13800000000', name: '管理员', role: 'admin' },
      { phone: '13800000001', name: '经办人小张', role: 'agent' },
      { phone: '13800000002', name: '经办人小李', role: 'agent' },
      { phone: '13800000003', name: '车商老王', role: 'dealer' },
    ];

    const insertMany = db.transaction((userList: typeof users) => {
      for (const user of userList) {
        insertUser.run(user.phone, user.name, hashedPassword, user.role);
      }
    });

    insertMany(users);
    logger.info('测试用户初始化完成');
  }
}
