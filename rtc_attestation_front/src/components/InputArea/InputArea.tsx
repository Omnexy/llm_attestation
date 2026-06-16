import {useState} from 'react';
import classes from './InputArea.module.css';
import React from "react";

interface InputAreaProps {
	onSend: (text: string) => void;
	onClear: () => void;
	disabled?: boolean;
	isConnected: boolean;
}

export const InputArea = ({ onSend, onClear, disabled = false, isConnected }: InputAreaProps) => {
	const [input, setInput] = useState('');

	const handleSubmit = (e: React.SubmitEvent) => {
		e.preventDefault();
		if (input.trim() && !disabled && isConnected) {
			onSend(input.trim());
			setInput('');
		}
	};

	return (
		<form className={classes.inputArea} onSubmit={handleSubmit}>
			<input
				type="text"
				value={input}
				onChange={(e) => setInput(e.target.value)}
				placeholder={isConnected ? 'Введите сообщение...' : 'Ожидание подключения...'}
				disabled={disabled || !isConnected}
			/>
			<button type="submit" disabled={disabled || !isConnected || !input.trim()}>
				Отправить
			</button>
			<button onClick={() => {
				onClear();
				setInput('');
			}}
					disabled={disabled || !isConnected}>
				Очистить историю
			</button>
		</form>
	);
};