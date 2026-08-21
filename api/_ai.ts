export const DEFAULT_AI_MODELS = [
  'meta-llama/llama-3.3-70b-instruct:free',
  'google/gemini-2.0-flash-exp:free',
  'qwen/qwen-2.5-72b-instruct:free',
  'mistralai/mistral-7b-instruct:free',
  'google/gemma-2-9b-it:free',
  'deepseek/deepseek-r1:free',
  'deepseek/deepseek-chat:free',
  'openai/gpt-oss-20b:free',
];

export function getOpenRouterKey(): string | undefined {
  return process.env.OPENROUTER_API_KEY || process.env.VITE_OPENROUTER_API_KEY;
}

export function getAIModels(): string[] {
  const envModels = process.env.OPENROUTER_MODELS;
  if (!envModels) return DEFAULT_AI_MODELS;
  const parsed = envModels.split(',').map((m) => m.trim()).filter(Boolean);
  return parsed.length > 0 ? parsed : DEFAULT_AI_MODELS;
}

export async function generateWithModelFallback(
  apiKey: string,
  contents: string,
  config?: Record<string, unknown>
) {
  const models = getAIModels();
  let lastError: unknown;

  for (const model of models) {
    try {
      const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': process.env.APP_URL || 'https://vercel.app',
          'X-Title': 'DPI Prioritization Platform',
        },
        body: JSON.stringify({
          model,
          messages: [{ role: 'user', content: contents }],
          ...(config?.responseMimeType === 'application/json'
            ? { response_format: { type: 'json_object' } }
            : {}),
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`OpenRouter ${response.status}: ${errorText}`);
      }

      const data = await response.json() as { choices?: Array<{ message?: { content?: string } }> };
      const text = data.choices?.[0]?.message?.content;
      if (!text) throw new Error('OpenRouter returned an empty response.');
      return { response: { text }, model };
    } catch (error) {
      lastError = error;
      console.error(`AI model ${model} failed; trying the next fallback model.`);
    }
  }

  throw lastError || new Error('No AI model succeeded.');
}
