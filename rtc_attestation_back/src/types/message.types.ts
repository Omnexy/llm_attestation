export type Role = 'user' | 'assistant' | 'system';

export interface ChatMessage {
	role: Role;
	content: string;
}

export type userMessageType = 'user_message' | 'clear_history';

export const isValidMessageType = (value: string):boolean => {
	return value === 'user_message'
		|| value === 'clear_history';
}

// сообщение от клиента
export interface ClientMessage {
	type: userMessageType;
	payload: {
		content: string;
	};
}

// сообщение от сервера
export interface ServerMessage {
	type: 'history' | 'typing_start' | 'chunk' | 'typing_end' | 'error';
	payload?: {
		content?: string;
		message?: string;
		messages?: ChatMessage[];
	};
}