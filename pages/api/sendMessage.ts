import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
	if (req.method !== "POST") {
		return res.status(405).json({ error: "Method Not Allowed" });
	}

	try {
		const { message } = req.body;
		console.log("Received message:", message);

		const telegramBotToken = process.env.TELEGRAM_BOT_TOKEN;
		const telegramChatId = process.env.TELEGRAM_CHAT_ID;

		if (!telegramBotToken || !telegramChatId) {
			console.error("Missing Telegram credentials");
			return res.status(500).json({ error: "Server misconfigured" });
		}

		const telegramRes = await fetch(
			`https://api.telegram.org/bot${telegramBotToken}/sendMessage`,
			{
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					chat_id: telegramChatId,
					text: message,
					parse_mode: "HTML",
				}),
			}
		);

		if (!telegramRes.ok) {
			const errorData = await telegramRes.json();
			console.error("Telegram API error:", errorData);
			return res.status(500).json({ error: "Telegram request failed", details: errorData });
		}

		const data = await telegramRes.json();
		console.log("Telegram response data:", data);
		res.status(200).json({ success: true, data });
	} catch (error) {
		console.error("Unexpected error:", error);
		res.status(500).json({ error: "Internal server error" });
	}
}
