import { createGeminiProvider } from './gemini.js';

// One place that turns the AI_PROVIDER setting into a provider. null means "not set up": the API then answers
// 503 ai_not_configured and everything else keeps working. Another provider can be added here without touching callers.
export function createAiProvider(config, fetchImpl) {
  if (!config.apiKey) return null;
  if (config.provider === 'gemini') return createGeminiProvider(config, fetchImpl);
  return null;
}
