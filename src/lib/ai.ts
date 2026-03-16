import type { ChatMessage, UserMemory } from "@/lib/memory";
import { buildContextPrompt } from "@/lib/memory";
import { languageNames } from "@/lib/translate";

const OPENAI_API_KEY = import.meta.env.VITE_OPENAI_API_KEY;
const RAW_CHAT_API_URL = import.meta.env.VITE_CHAT_API_URL;
const CHAT_API_URL = RAW_CHAT_API_URL || (import.meta.env.DEV ? "http://localhost:8000" : "");
const OPENAI_URL = "https://api.openai.com/v1/chat/completions";

function ensureUrl(url: string) {
  return url.replace(/\/+$/, "");
}

export async function generateAiResponse(
  userMessage: string,
  memory: UserMemory,
  language: string,
  chatHistory: ChatMessage[] = [],
): Promise<string> {
  const languageName = languageNames[language as keyof typeof languageNames] || language;

  // If the app is configured to use a backend chat API, prefer that.
  if (CHAT_API_URL) {
    const url = `${ensureUrl(CHAT_API_URL)}/chat`;
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        message: userMessage,
        language,
      }),
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Chat API error: ${res.status} ${res.statusText} - ${text}`);
    }

    const data = (await res.json()) as { reply?: string };
    if (!data.reply) {
      throw new Error("No reply from chat API");
    }

    return data.reply.trim();
  }

  // Fallback to direct OpenAI usage.
  if (!OPENAI_API_KEY) {
    throw new Error("OpenAI API key not configured (VITE_OPENAI_API_KEY)");
  }

  const systemPrompt = buildContextPrompt(memory);
  const languageInstruction = `Please respond in ${languageName}. If the user writes in another language, continue responding in ${languageName}. Keep responses warm, gentle, and conversational like a caring friend.`;

  const messages = [
    { role: "system", content: `${systemPrompt}\n\n${languageInstruction}` },
    ...chatHistory.slice(-6).map((m) => ({ role: m.role, content: m.content })),
    { role: "user", content: userMessage },
  ];

  const res = await fetch(OPENAI_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: "gpt-3.5-turbo",
      messages,
      temperature: 0.8,
      max_tokens: 350,
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`OpenAI error: ${res.status} ${res.statusText} - ${text}`);
  }

  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };

  const content = data.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error("No response from OpenAI");
  }

  return content.trim();
}
