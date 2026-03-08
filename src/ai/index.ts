import Anthropic from '@anthropic-ai/sdk';

const client = new Anthropic();

export const MODEL = 'claude-opus-4-6';

export interface AiMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface AiCallOptions {
  system?: string;
  messages: AiMessage[];
  maxTokens?: number;
  jsonOutput?: boolean;
}

/**
 * Egyszerű AI hívás — szöveges választ ad vissza.
 * Streaming-et használ a timeout elkerülésére.
 */
export async function callAi(options: AiCallOptions): Promise<string> {
  const stream = client.messages.stream({
    model: MODEL,
    max_tokens: options.maxTokens ?? 2048,
    thinking: { type: 'adaptive' },
    ...(options.system ? { system: options.system } : {}),
    messages: options.messages,
  });

  const message = await stream.finalMessage();

  for (const block of message.content) {
    if (block.type === 'text') return block.text;
  }

  return '';
}

/**
 * Strukturált JSON választ kér az AI-tól.
 * A system prompt utasítja a modellt JSON visszaadására.
 */
export async function callAiJson<T = unknown>(options: AiCallOptions): Promise<T> {
  const jsonSystem = [
    options.system ?? '',
    'FONTOS: A válaszodat kizárólag valid JSON formátumban add vissza, semmi más szöveg nélkül.',
  ].filter(Boolean).join('\n\n');

  const text = await callAi({ ...options, system: jsonSystem });

  const match = text.match(/```json\s*([\s\S]*?)\s*```/) ?? text.match(/(\{[\s\S]*\}|\[[\s\S]*\])/);
  const jsonStr = match ? (match[1] ?? match[0]) : text.trim();

  return JSON.parse(jsonStr) as T;
}
