import { create } from 'zustand';
import type {ChatState} from "../types/chat.types.ts";

export const useChatStore = create<ChatState>((set) => ({
	messages: [],
	isConnected: false,
	isTyping: false,
	error: null,

	addMessage: (message) =>
		set((state) => ({
			messages: [...state.messages, message],
		})),

	updateLastAssistantMessage: (content) =>
		set((state) => {
			const messages = [...state.messages];
			const lastMessage = messages[messages.length - 1];
			if (lastMessage && lastMessage.role === 'assistant') {
				lastMessage.content = content;
			} else {
				messages.push({
					id: Date.now().toString(),
					role: 'assistant',
					content: content,
					timestamp: Date.now(),
				});
			}
			return { messages };
		}),

	setConnected: (status) => set({ isConnected: status }),
	setTyping: (typing) => set({ isTyping: typing }),
	setError: (error) => set({ error }),
	clearError: () => set({ error: null }),
	resetChat: () => set({ messages: [], isTyping: false, error: null }),
	setMessages: (messages) => set({ messages }),
}));