import WebSocket from 'ws';
import {ClientMessage, ServerMessage, ChatMessage, isValidMessageType} from '../types/message.types';
import { loadSystemPrompt } from '../config/system_prompt';
import { streamYandexGPT } from '../services/yandexgpt.service';
import {saveMessage, getHistory, clearHistory} from '../db/messages.repository';

const sendHistory = async (socket: WebSocket, connectionId: string):Promise<ChatMessage[]> => {
	let history = await getHistory(connectionId, 20);

	const historyMessage: ServerMessage = {
		type: 'history',
		payload: { messages: history }
	};
	socket.send(JSON.stringify(historyMessage));
	return history;
}

export async function handleConnection(socket: WebSocket, connectionId: string) {
	console.log(`Client connected: ${connectionId}`);

	let history = await sendHistory(socket, connectionId);

	// Системный промпт не храним в файле, добавляем при каждом запросе
	const systemPrompt = loadSystemPrompt();

	socket.on('message', async (data: string) => {
		try {
			const parsed: ClientMessage = JSON.parse(data.toString());

			if (!isValidMessageType(parsed.type)) {
				console.warn('Unknown message type:', parsed.type);
				return;
			}

			if(parsed.type === 'clear_history') {
				await clearHistory(connectionId);
				history = await sendHistory(socket, connectionId);
				return;
			}

			const userContent = parsed.payload.content.trim();
			if (!userContent) return;

			const userMessage: ChatMessage = { role: 'user', content: userContent };
			await saveMessage(connectionId, userMessage);

			history.push(userMessage);

			const startMsg: ServerMessage = { type: 'typing_start' };
			socket.send(JSON.stringify(startMsg));

			const messagesForAPI = [
				{ role: 'system' as const, text: systemPrompt },
				...history.map(msg => ({ role: msg.role, text: msg.content })),
			];

			let assistantFullContent = '';

			await streamYandexGPT(
				messagesForAPI,
				(chunk) => {
					assistantFullContent += chunk;
					const chunkMsg: ServerMessage = { type: 'chunk', payload: { content: chunk } };
					socket.send(JSON.stringify(chunkMsg));
				},
				async () => {
					// Сохраняем ответ ассистента в БД
					if (assistantFullContent) {
						const assistantMessage: ChatMessage = { role: 'assistant', content: assistantFullContent };
						await saveMessage(connectionId, assistantMessage);
						history.push(assistantMessage);
					}
					const endMsg: ServerMessage = { type: 'typing_end' };
					socket.send(JSON.stringify(endMsg));
				},
				(error) => {
					console.error('YandexGPT stream error:', error);
					const errorMsg: ServerMessage = { type: 'error', payload: { message: 'Ошибка при получении ответа от модели' } };
					socket.send(JSON.stringify(errorMsg));
					const endMsg: ServerMessage = { type: 'typing_end' };
					socket.send(JSON.stringify(endMsg));
				}
			);
		} catch (err) {
			console.error('Failed to process message:', err);
			const errorMsg: ServerMessage = { type: 'error', payload: { message: 'Внутренняя ошибка сервера' } };
			socket.send(JSON.stringify(errorMsg));
		}
	});

	socket.on('close', () => {
		console.log(`Client disconnected: ${connectionId}`);
	});

	socket.on('error', (err) => {
		console.error(`WebSocket error for ${connectionId}:`, err);
	});
}