import { getDb } from '../lib/db.js';
export function ensureUser(telegramId, username) {
    const db = getDb();
    const existing = db.prepare('SELECT id FROM users WHERE telegram_id = ?').get(telegramId);
    if (existing)
        return existing.id;
    const now = Date.now();
    const res = db.prepare('INSERT INTO users (telegram_id, username, created_at) VALUES (?, ?, ?)').run(telegramId, username || null, now);
    db.prepare('INSERT INTO balances (user_id, available, locked) VALUES (?, 0, 0)').run(res.lastInsertRowid);
    return res.lastInsertRowid;
}
export function getBalance(userId) {
    const db = getDb();
    const row = db.prepare('SELECT available, locked FROM balances WHERE user_id = ?').get(userId);
    return row || { available: 0, locked: 0 };
}
export function credit(userId, amount) {
    const db = getDb();
    const tx = db.transaction(() => {
        db.prepare('UPDATE balances SET available = available + ? WHERE user_id = ?').run(amount, userId);
    });
    tx();
}
export function transfer(fromUserId, toUserId, amount, memo) {
    if (amount <= 0)
        throw new Error('Amount must be positive');
    const db = getDb();
    const tx = db.transaction(() => {
        const bal = db.prepare('SELECT available FROM balances WHERE user_id = ?').get(fromUserId);
        if (!bal || bal.available < amount)
            throw new Error('Insufficient balance');
        db.prepare('UPDATE balances SET available = available - ? WHERE user_id = ?').run(amount, fromUserId);
        db.prepare('UPDATE balances SET available = available + ? WHERE user_id = ?').run(amount, toUserId);
        db.prepare('INSERT INTO transfers (from_user_id, to_user_id, amount, memo, created_at) VALUES (?, ?, ?, ?, ?)')
            .run(fromUserId, toUserId, amount, memo || null, Date.now());
    });
    tx();
}
//# sourceMappingURL=ledger.js.map