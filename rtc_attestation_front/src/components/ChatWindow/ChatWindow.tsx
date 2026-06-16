import classes from './ChatWindow.module.css';
import { useChatStore } from '../../store/chatStore';
import { useWebSocket } from '../../hooks/useWebSocket';
import { MessageList } from '../MessageList/MessageList';
import { InputArea } from '../InputArea/InputArea';

const getUserId = () => {
	let userId = localStorage.getItem('chat_user_id');
	if (!userId) {
		userId = crypto.randomUUID ? crypto.randomUUID() : Date.now().toString();
		localStorage.setItem('chat_user_id', userId);
	}
	return userId;
};

export const ChatWindow = () => {
	const { messages, isTyping, isConnected, error, addMessage } = useChatStore();
	const { sendMessage, clearHistory } = useWebSocket('ws://localhost:8080', getUserId());

	const handleSend = (text: string) => {
		addMessage({
			id: Date.now().toString(),
			role: 'user',
			content: text,
			timestamp: Date.now(),
		});
		sendMessage(text);
	};

	return (
		<div className={classes.chatWindow}>
			<div className={classes.chatHeader}>
				<h2>Консультант по недвижимости</h2>
				<div className={`${classes.status} ${isConnected ? classes.connected : classes.disconnected}`}>
					{isConnected ? '● Онлайн' : '● Офлайн'}
				</div>
			</div>
			{error && <div className={classes.errorBanner}>{error}</div>}
			<MessageList messages={messages} isTyping={isTyping} />
			<InputArea onSend={handleSend} onClear={clearHistory} disabled={isTyping} isConnected={isConnected} />
		</div>
	);
};