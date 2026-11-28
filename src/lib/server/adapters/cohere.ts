import { openAiCompatible } from './openai-compatible';
import { bearer, getJson } from './shared';
import type { Adapter } from './types';

/** Chat uses Cohere's OpenAI-compatible API; model listing uses the native one. */
export const cohere: Adapter = {
  ...openAiCompatible('https://api.cohere.ai/compatibility/v1'),

  async listModels(apiKey) {
    const body = await getJson<{ models: { name: string }[] }>({
      url: 'https://api.cohere.com/v1/models?endpoint=chat&page_size=1000',
      headers: bearer(apiKey),
    });
    return body.models.map(({ name }) => ({ id: name }));
  },
};
