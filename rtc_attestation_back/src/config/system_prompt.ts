import fs from 'fs';
import path from 'path';

export function loadSystemPrompt(): string {
	const promptPath = path.join(__dirname, '../../params/system_prompt.txt');
	const listPath = path.join(__dirname, '../../params/system_flatList.txt');
	let list: string = '';
	try {
		try {
			list = fs.readFileSync(listPath, 'utf8');
		}
		catch(e) {
			list = '';
		}
		const prompt = fs.readFileSync(promptPath, 'utf-8');
		return `${prompt}\n${list && `Список квартир: \n${list}`}`;
	} catch (err) {
		console.error('Failed to load system_prompt.txt', err);
		return 'Ты – консультант по недвижимости. Отвечай вежливо и по делу.';
	}
}