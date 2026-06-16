import classes from './MessageItem.module.css';
import type {Message} from '../../types/chat.types.ts';

interface MessageItemProps {
	message: Message;
}

export const MessageItem = ({ message }: MessageItemProps) => {
	const isUser = message.role === 'user';
	const time = new Date(message.timestamp).toLocaleTimeString([], {
		hour: '2-digit',
		minute: '2-digit',
	});

	return (
		<div className={`${classes.message} ${isUser ? classes.user : classes.assistant}`}>
			<div className={classes.messageContent}>{message.content}</div>
			<div className={classes.messageTime}>{time}</div>
		</div>
	);
};