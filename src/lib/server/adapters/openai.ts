import { openAiCompatible } from './openai-compatible';
import { bearer } from './shared';
import { MAX_OUTPUT_TOKENS, type Adapter } from './types';

const BASE_URL = 'https://api.openai.com/v1';

/** Tests through the Responses API: some OpenAI models are not served by chat completions. */
export const openAi: Adapter = {
  listModels: openAiCompatible(BASE_URL).listModels,

  testRequest: (apiKey, model, prompt) => ({
    url: `${BASE_URL}/responses`,
    headers: bearer(apiKey),
    body: { model, input: prompt, max_output_tokens: MAX_OUTPUT_TOKENS, store: false },
  }),

  readReply: (body: any) =>
    (body?.output ?? [])
      .flatMap((item: any) => item.content ?? [])
      .map((part: any) => part.text ?? '')
      .join(''),
};
