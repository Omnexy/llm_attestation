import { config } from '../config/env';

interface YandexGPTMessage {
	role: 'system' | 'user' | 'assistant';
	text: string;
}

interface YandexGPTRequest {
	modelUri: string;
	completionOptions: {
		stream: boolean;
		temperature: number;
		maxTokens: number;
	};
	messages: YandexGPTMessage[];
}

export async function streamYandexGPT(
	messages: YandexGPTMessage[],
	onChunk: (chunk: string) => void,
	onEnd: () => void,
	onError: (error: Error) => void
) {
	const modelUri = `gpt://${config.yandexFolderId}/${config.yandexModel}`;

	const requestBody: YandexGPTRequest = {
		modelUri,
		completionOptions: {
			stream: true,
			temperature: 0.7,
			maxTokens: 2000,
		},
		messages,
	};

	try {
		const response = await fetch('https://llm.api.cloud.yandex.net/foundationModels/v1/completion', {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
				Authorization: `Api-Key ${config.yandexApiKey}`,
			},
			body: JSON.stringify(requestBody),
		});

		if (!response.ok) {
			const errorText = await response.text();
			throw new Error(`YandexGPT API error: ${response.status} ${errorText}`);
		}

		const reader = response.body?.getReader();
		const decoder = new TextDecoder();
		let buffer = '';

		while (reader) {
			const { done, value } = await reader.read();
			if (done) break;

			buffer += decoder.decode(value, { stream: true });
			const lines = buffer.split('\n');
			buffer = lines.pop() || '';

			for (const line of lines) {
				if (line.trim() === '') continue;
				try {
					const parsed = JSON.parse(line);
					// Поле с текстом в ответе YandexGPT
					const text = parsed.result?.alternatives?.[0]?.message?.text;
					if (text) {
						onChunk(text);
					}
				} catch (err) {
					console.warn('Failed to parse JSON line:', line, err);
				}
			}
		}
		onEnd();
	} catch (err) {
		onError(err as Error);
	}
}