import { createOnlineCompilerProvider } from './onlinecompiler.js';

// Returns null when no provider is configured, which the API reports as 503 exec_not_configured.
export function createProvider(config, deps = {}) {
  if (config.provider === 'onlinecompiler' && config.apiKey) {
    return createOnlineCompilerProvider({ apiKey: config.apiKey, baseUrl: config.baseUrl, ...deps });
  }
  return null;
}
