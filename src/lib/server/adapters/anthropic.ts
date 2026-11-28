import { getJson } from './shared';
import { MAX_OUTPUT_TOKENS, type Adapter } from './types';

const BASE_URL = 'https://api.anthropic.com/v1';

const headers = (apiKey: string) => ({ 'x-api-key': apiKey, 'anthropic-version': '2023-06-01' });

export const anthropic: Adapter = {
  async listModels(apiKey) {
    const body = await getJson<{ data: { id: string; display_name?: string }[] }>({
      url: `${BASE_URL}/models?limit=1000`,
      headers: headers(apiKey),
    });
    return body.data.map(({ id, display_name }) => ({ id, label: display_name }));
  },

  testRequest: (apiKey, model, prompt) => ({
    url: `${BASE_URL}/messages`,
    headers: headers(apiKey),
    body: { model, max_tokens: MAX_OUTPUT_TOKENS, messages: [{ role: 'user', content: prompt }] },
  }),

  readReply: (body: any) => (body?.content ?? []).map((block: any) => block.text ?? '').join(''),
};
