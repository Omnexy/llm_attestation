import { WebSocketServer } from 'ws';
import { config } from './config/env';
import { handleConnection } from './websocket/handler';
import { randomUUID } from 'crypto';

const wss = new WebSocketServer({ port: config.port });

console.log(`WebSocket server is running on ws://localhost:${config.port}`);

wss.on('connection', (socket, req) => {
	const urlParams = new URL(req.url || '', `http://${req.headers.host}`);
	let connectionId = urlParams.searchParams.get('userId');
	if (!connectionId) {
		connectionId = randomUUID(); // генерируем новый ID для нового пользователя
	}
	handleConnection(socket, connectionId);
});