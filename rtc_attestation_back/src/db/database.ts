import sqlite3 from 'sqlite3';
import path from 'path';
import fs from 'fs';

const instanceDir = path.join(__dirname, '../../instance');
if (!fs.existsSync(instanceDir)) {
	fs.mkdirSync(instanceDir, { recursive: true });
}

const dbPath = path.join(instanceDir, 'site.db');
export const db = new sqlite3.Database(dbPath);

db.serialize(() => {
	db.run(`CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      connection_id TEXT NOT NULL,
      role TEXT NOT NULL,
      content TEXT NOT NULL,
      timestamp INTEGER NOT NULL
    )
  `);
	// Индекс для быстрой выборки истории по connection_id
	db.run(`CREATE INDEX IF NOT EXISTS idx_connection_id ON messages(connection_id)`);
});