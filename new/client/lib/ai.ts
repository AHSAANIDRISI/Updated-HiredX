export type ChatMessage = { role: "system" | "user" | "assistant"; content: string };

export async function aiChat(messages: ChatMessage[], options?: { model?: string; temperature?: number; max_tokens?: number }) {
  const r = await fetch("/api/ai", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages, ...(options || {}) }),
  });
  if (!r.ok) {
    const t = await r.text();
    throw new Error(`AI request failed: ${t}`);
  }
  const data = await r.json();
  return String(data.content || "");
}
