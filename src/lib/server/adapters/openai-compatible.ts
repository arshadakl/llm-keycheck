import { bearer, getJson, isChatModel } from './shared';
import { MAX_OUTPUT_TOKENS, type Adapter } from './types';

type ModelRow = { id: string };

/** The `/models` + `/chat/completions` dialect most vendors implement. */
export function openAiCompatible(baseUrl: string): Adapter {
  return {
    async listModels(apiKey) {
      const body = await getJson<ModelRow[] | { data: ModelRow[] }>({
        url: `${baseUrl}/models`,
        headers: bearer(apiKey),
      });
      // Together returns a bare array instead of `{ data }`.
      const rows = Array.isArray(body) ? body : body.data;
      return rows.filter(({ id }) => isChatModel(id)).map(({ id }) => ({ id }));
    },

    testRequest: (apiKey, model, prompt) => ({
      url: `${baseUrl}/chat/completions`,
      headers: bearer(apiKey),
      body: { model, messages: [{ role: 'user', content: prompt }], max_tokens: MAX_OUTPUT_TOKENS },
    }),

    readReply: (body: any) => body?.choices?.[0]?.message?.content ?? '',
  };
}
