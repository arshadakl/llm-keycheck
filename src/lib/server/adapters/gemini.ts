import { getJson, isChatModel } from './shared';
import { MAX_OUTPUT_TOKENS, type Adapter } from './types';

const BASE_URL = 'https://generativelanguage.googleapis.com/v1beta';

// Header auth keeps the key out of URLs, which tend to end up in logs.
const headers = (apiKey: string) => ({ 'x-goog-api-key': apiKey });

interface GeminiModel {
  name: string;
  displayName?: string;
  supportedGenerationMethods?: string[];
}

export const gemini: Adapter = {
  async listModels(apiKey) {
    const body = await getJson<{ models: GeminiModel[] }>({
      url: `${BASE_URL}/models?pageSize=1000`,
      headers: headers(apiKey),
    });
    return body.models
      .filter((model) => model.supportedGenerationMethods?.includes('generateContent'))
      .map((model) => ({ id: model.name.replace(/^models\//, ''), label: model.displayName }))
      .filter(({ id }) => isChatModel(id));
  },

  testRequest: (apiKey, model, prompt) => ({
    url: `${BASE_URL}/models/${encodeURIComponent(model)}:generateContent`,
    headers: headers(apiKey),
    body: {
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { maxOutputTokens: MAX_OUTPUT_TOKENS },
    },
  }),

  readReply: (body: any) =>
    (body?.candidates?.[0]?.content?.parts ?? []).map((part: any) => part.text ?? '').join(''),
};
