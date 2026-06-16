import { db } from './database';
import { ChatMessage } from '../types/message.types';

export async function saveMessage(connectionId: string, message: ChatMessage): Promise<void> {
	const timestamp = Date.now();
	return new Promise((resolve, reject) => {
		db.run(
			`INSERT INTO messages (connection_id, role, content, timestamp) VALUES (?, ?, ?, ?)`,
			[connectionId, message.role, message.content, timestamp],
			(err) => {
				if (err) reject(err);
				else resolve();
			}
		);
	});
}

export async function getHistory(connectionId: string, limit: number = 20): Promise<ChatMessage[]> {
	return new Promise((resolve, reject) => {
		db.all(
			`SELECT role, content FROM messages 
       WHERE connection_id = ? 
       ORDER BY timestamp ASC 
       LIMIT ?`,
			[connectionId, limit],
			(err, rows: any[]) => {
				if (err) reject(err);
				else {
					const messages: ChatMessage[] = rows.map(row => ({
						role: row.role,
						content: row.content,
					}));
					resolve(messages);
				}
			}
		);
	});
}

// Очистка старых сообщений для конкретного connectionId
export async function clearHistory(connectionId: string): Promise<void> {
	return new Promise((resolve, reject) => {
		db.run(`DELETE FROM messages WHERE connection_id = ?`, [connectionId], (err) => {
			if (err) reject(err);
			else resolve();
		});
	});
}