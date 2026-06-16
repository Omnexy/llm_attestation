import dotenv from 'dotenv';
dotenv.config();

export const config = {
	port: parseInt(process.env.PORT || '8080', 10),
	yandexFolderId: process.env.YANDEX_FOLDER_ID,
	yandexApiKey: process.env.YANDEX_API_KEY,
	yandexModel: process.env.YANDEX_MODEL
};

if (!config.yandexFolderId || !config.yandexApiKey) {
	console.error('YANDEX_FOLDER_ID and YANDEX_API_KEY are required');
	process.exit(1);
}