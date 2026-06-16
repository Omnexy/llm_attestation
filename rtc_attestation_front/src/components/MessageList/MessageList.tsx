import { useEffect, useRef } from 'react';
import classes from './MessageList.module.css';
import type {Message} from '../../types/chat.types';
import { MessageItem } from '../MessageItem/MessageItem';
import { TypingIndicator } from '../TypingIndicator/TypingIndicator';

interface MessageListProps {
	messages: Message[];
	isTyping: boolean;
}

export const MessageList = ({ messages, isTyping }: MessageListProps) => {
	const bottomRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
	}, [messages, isTyping]);

	return (
		<div className={classes.messageList}>
			{messages.map((msg) => (
				<MessageItem key={msg.id} message={msg} />
			))}
			{isTyping && (
				<div className={`${classes.message} ${classes.assistant}`}>
					<div className={classes.typingWrapper}>
						<TypingIndicator />
					</div>
				</div>
			)}
			<div ref={bottomRef} />
		</div>
	);
};