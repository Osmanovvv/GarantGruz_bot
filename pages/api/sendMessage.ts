import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
	// Разрешённые источники
	const allowedOrigins = [
		"https://garantgruz.ru",
		"https://www.garantgruz.ru",
		"http://localhost:3000", // для локалки
	];

	const origin = req.headers.origin || "";
	if (allowedOrigins.includes(origin)) {
		res.setHeader("Access-Control-Allow-Origin", origin);
	}
	res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
	res.setHeader("Access-Control-Allow-Headers", "Content-Type");

	// Обработка preflight-запроса
	if (req.method === "OPTIONS") {
		return res.status(200).end();
	}

	if (req.method !== "POST") {
		return res.status(405).json({ error: "Method Not Allowed" });
	}
	console.log("Token used:", process.env.TELEGRAM_BOT_TOKEN);

	try {
		const { message } = req.body;
		console.log("Received message:", message);

		const telegramBotToken = process.env.TELEGRAM_BOT_TOKEN;
		const telegramChatId = process.env.TELEGRAM_CHAT_ID;

		if (!telegramBotToken || !telegramChatId) {
			return res.status(500).json({ error: "Telegram config is missing" });
		}

		const response = await fetch(
			`https://api.telegram.org/bot${telegramBotToken}/sendMessage`,
			{
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					chat_id: telegramChatId,
					text: message,
				}),
			}
		);

		if (!response.ok) {
			const errorData = await response.json();
			return res.status(500).json({ error: "Failed to send message", details: errorData });
		}

		res.status(200).json({ success: true });
	} catch (error) {
		console.error("Error sending message:", error);
		res.status(500).json({ error: "Internal Server Error" });
	}
}
