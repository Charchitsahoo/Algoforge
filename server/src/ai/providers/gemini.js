// Google Gemini API (generateContent) over plain fetch. The key goes in a header, never in the URL, so it can't
// leak through logs. Errors carry a `kind`; provider error text and the key are never passed on.
export function createGeminiProvider(config, fetchImpl = (...a) => fetch(...a)) {
  async function complete({ system, user }) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), config.timeoutMs);
    let res;
    try {
      res = await fetchImpl(`${config.baseUrl}/v1beta/models/${encodeURIComponent(config.model)}:generateContent`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-goog-api-key': config.apiKey },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: system }] },
          contents: [{ role: 'user', parts: [{ text: user }] }],
          // Thinking models spend part of this budget before answering, so leave generous headroom.
          generationConfig: { maxOutputTokens: config.maxOutputTokens * 3, temperature: 0.4 },
        }),
        signal: ctrl.signal,
      });
    } catch (err) {
      throw Object.assign(new Error(err?.name === 'AbortError' ? 'timeout' : 'network error'), { kind: 'unavailable' });
    } finally {
      clearTimeout(timer);
    }
    if (!res.ok) {
      const kind = res.status === 429 ? 'rate_limited' : res.status === 401 || res.status === 403 ? 'bad_key' : 'unavailable';
      throw Object.assign(new Error(`provider http ${res.status}`), { kind, httpStatus: res.status });
    }
    const data = await res.json().catch(() => null);
    const parts = data?.candidates?.[0]?.content?.parts || [];
    const text = parts.filter((p) => typeof p?.text === 'string' && !p.thought).map((p) => p.text).join('').trim();
    if (!text) throw Object.assign(new Error('empty response'), { kind: 'unavailable' });
    return { text, model: data?.modelVersion || config.model };
  }
  return { name: 'gemini', complete };
}
