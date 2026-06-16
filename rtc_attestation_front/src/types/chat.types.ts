export interface Message {
	id: string;
	role: 'user' | 'assistant';
	content: string;
	timestamp: number;
}

export interface ChatState {
	messages: Message[];
	isConnected: boolean;
	isTyping: boolean;
	error: string | null;

	addMessage: (message: Message) => void;
	updateLastAssistantMessage: (content: string) => void;
	setConnected: (status: boolean) => void;
	setTyping: (typing: boolean) => void;
	setError: (error: string | null) => void;
	clearError: () => void;
	resetChat: () => void;
	setMessages: (messages: Message[]) => void;
}