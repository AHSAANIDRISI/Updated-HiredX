import type { Request, Response } from "express";

export async function handleAI(req: Request, res: Response) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: "GEMINI_API_KEY not configured" });
    }

    const { messages, model = "gemini-1.5-flash", temperature = 0.3, max_tokens = 400 } = req.body || {};
    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: "messages array required" });
    }

    // Convert OpenAI format messages to Gemini format
    const contents = messages.map(msg => ({
      role: msg.role === "assistant" ? "model" : "user",
      parts: [{ text: msg.content }]
    }));

    const requestBody = {
      contents,
      generationConfig: {
        temperature,
        maxOutputTokens: max_tokens
      }
    };

    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(requestBody),
    });

    if (!r.ok) {
      const txt = await r.text();
      return res.status(500).json({ error: "Gemini request failed", detail: txt });
    }
    const data = await r.json();
    const content = data.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
    res.json({ content, usage: data.usageMetadata });
  } catch (e: any) {
    res.status(500).json({ error: "AI proxy error", detail: String(e?.message || e) });
  }
}
