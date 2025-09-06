import Database from 'better-sqlite3';
import { config } from '../config.js';
import { logger } from './logger.js';
let db = null;
export function getDb() {
    if (!db)
        throw new Error('DB not initialized');
    return db;
}
export async function ensureDb() {
    if (db)
        return;
    db = new Database(config.dbFile);
    db.pragma('journal_mode = WAL');
    db.pragma('busy_timeout = 5000');
    const createStatements = [
        `CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      telegram_id TEXT UNIQUE NOT NULL,
      username TEXT,
      created_at INTEGER NOT NULL
    )`,
        `CREATE TABLE IF NOT EXISTS balances (
      user_id INTEGER PRIMARY KEY,
      available INTEGER NOT NULL DEFAULT 0,
      locked INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY(user_id) REFERENCES users(id)
    )`,
        `CREATE TABLE IF NOT EXISTS transfers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      from_user_id INTEGER,
      to_user_id INTEGER,
      amount INTEGER NOT NULL,
      memo TEXT,
      created_at INTEGER NOT NULL,
      FOREIGN KEY(from_user_id) REFERENCES users(id),
      FOREIGN KEY(to_user_id) REFERENCES users(id)
    )`,
        `CREATE TABLE IF NOT EXISTS deposits (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      address TEXT NOT NULL,
      txid TEXT NOT NULL,
      vout INTEGER NOT NULL,
      value INTEGER NOT NULL,
      confirmations INTEGER NOT NULL,
      credited INTEGER NOT NULL DEFAULT 0,
      created_at INTEGER NOT NULL,
      FOREIGN KEY(user_id) REFERENCES users(id)
    )`,
        `CREATE TABLE IF NOT EXISTS withdrawals (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      to_address TEXT NOT NULL,
      amount INTEGER NOT NULL,
      fee INTEGER NOT NULL,
      status TEXT NOT NULL,
      txid TEXT,
      created_at INTEGER NOT NULL,
      FOREIGN KEY(user_id) REFERENCES users(id)
    )`,
        `CREATE TABLE IF NOT EXISTS user_addresses (
      user_id INTEGER PRIMARY KEY,
      address TEXT NOT NULL,
      path TEXT,
      created_at INTEGER NOT NULL,
      FOREIGN KEY(user_id) REFERENCES users(id)
    )`,
    ];
    const tx = db.transaction(() => {
        for (const sql of createStatements) {
            db.prepare(sql).run();
        }
    });
    tx();
    logger.info({ dbFile: config.dbFile }, 'SQLite ready');
}
//# sourceMappingURL=db.js.map