import {useCallback, useEffect, useRef} from 'react';
import {useChatStore} from '../store/chatStore';
import type {Message} from "../types/chat.types.ts";

export const useWebSocket = (url: string, userId: string) => {
	const wsRef = useRef<WebSocket | null>(null);
	const {
		updateLastAssistantMessage,
		setConnected,
		setTyping,
		setError,
		clearError,
		setMessages,
	} = useChatStore();

	const sendMessage = useCallback(
		(content: string) => {
			if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
				wsRef.current.send(
					JSON.stringify({
						type: 'user_message',
						payload: {content},
					})
				);
			} else {
				setError('WebSocket не подключён');
			}
		},
		[setError]
	);

	const clearHistory = useCallback(
		() => {
			if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
				wsRef.current.send(
					JSON.stringify({
						type: 'clear_history'
					})
				);
			} else {
				setError('WebSocket не подключён');
			}
		},
		[setError]
	);

	useEffect(() => {
		let messages: Message[] = [];
		const ws = new WebSocket(`${url}?userId=${userId}`);
		wsRef.current = ws;

		ws.onopen = () => {
			console.log('WebSocket connected');
			setConnected(true);
			clearError();
		};
		

		ws.onmessage = (event) => {
			try {
				const data = JSON.parse(event.data);
				switch (data.type) {
					case 'typing_start':
						setTyping(true);
						break;
					case 'chunk':
						if (data.payload?.content) {
							updateLastAssistantMessage(data.payload.content);
						}
						break;
					case 'typing_end':
						setTyping(false);
						break;
					case 'error':
						setError(data.payload?.message || 'Неизвестная ошибка');
						setTyping(false);
						break;
					case 'history':
						messages = data.payload.messages.map((msg: Message, idx: number) => ({
							id: `${Date.now()}-${idx}`,
							role: msg.role,
							content: msg.content,
							timestamp: Date.now() - (data.payload.messages.length - idx) * 1000,
						}));
						setMessages(messages);
						break;
					default:
						console.warn('Unknown message type:', data.type);
				}
			} catch (err) {
				console.error('Failed to parse WebSocket message', err);
				setError('Ошибка обработки сообщения от сервера');
			}
		};

		ws.onerror = (error) => {
			console.error('WebSocket error:', error);
			setError('Ошибка соединения');
			setConnected(false);
		};

		ws.onclose = () => {
			console.log('WebSocket disconnected');
			setConnected(false);
		};

		return () => {
			ws.close();
		};
	}, [url, setConnected, setTyping, setError, clearError, updateLastAssistantMessage]);

	return {sendMessage, clearHistory};
};