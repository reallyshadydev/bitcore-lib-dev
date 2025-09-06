import { getDb } from '../lib/db.js';

export type Balance = { available: number; locked: number };

export function ensureUser(telegramId: string, username?: string): number {
  const db = getDb();
  const existing = db.prepare('SELECT id FROM users WHERE telegram_id = ?').get(telegramId) as { id: number } | undefined;
  if (existing) return existing.id;
  const now = Date.now();
  const res = db.prepare('INSERT INTO users (telegram_id, username, created_at) VALUES (?, ?, ?)').run(telegramId, username || null, now);
  db.prepare('INSERT INTO balances (user_id, available, locked) VALUES (?, 0, 0)').run(res.lastInsertRowid as number);
  return res.lastInsertRowid as number;
}

export function getBalance(userId: number): Balance {
  const db = getDb();
  const row = db.prepare('SELECT available, locked FROM balances WHERE user_id = ?').get(userId) as Balance | undefined;
  return row || { available: 0, locked: 0 };
}

export function credit(userId: number, amount: number): void {
  const db = getDb();
  const tx = db.transaction(() => {
    db.prepare('UPDATE balances SET available = available + ? WHERE user_id = ?').run(amount, userId);
  });
  tx();
}

export function transfer(fromUserId: number, toUserId: number, amount: number, memo?: string): void {
  if (amount <= 0) throw new Error('Amount must be positive');
  const db = getDb();
  const tx = db.transaction(() => {
    const bal = db.prepare('SELECT available FROM balances WHERE user_id = ?').get(fromUserId) as { available: number } | undefined;
    if (!bal || bal.available < amount) throw new Error('Insufficient balance');
    db.prepare('UPDATE balances SET available = available - ? WHERE user_id = ?').run(amount, fromUserId);
    db.prepare('UPDATE balances SET available = available + ? WHERE user_id = ?').run(amount, toUserId);
    db.prepare('INSERT INTO transfers (from_user_id, to_user_id, amount, memo, created_at) VALUES (?, ?, ?, ?, ?)')
      .run(fromUserId, toUserId, amount, memo || null, Date.now());
  });
  tx();
}

