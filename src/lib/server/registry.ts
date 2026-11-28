import type { ProviderId } from '@/lib/providers/catalog';
import { anthropic } from './adapters/anthropic';
import { cohere } from './adapters/cohere';
import { gemini } from './adapters/gemini';
import { openAi } from './adapters/openai';
import { openAiCompatible } from './adapters/openai-compatible';
import type { Adapter } from './adapters/types';

/**
 * Vendor URLs are fixed here and never taken from a request,
 * so the server cannot be pointed at an arbitrary host.
 * `Record<ProviderId, …>` makes a catalog entry without an adapter a type error.
 */
export const ADAPTERS: Record<ProviderId, Adapter> = {
  openai: openAi,
  anthropic,
  gemini,
  cohere,
  xai: openAiCompatible('https://api.x.ai/v1'),
  deepseek: openAiCompatible('https://api.deepseek.com'),
  mistral: openAiCompatible('https://api.mistral.ai/v1'),
  qwen: openAiCompatible('https://dashscope-intl.aliyuncs.com/compatible-mode/v1'),
  moonshot: openAiCompatible('https://api.moonshot.ai/v1'),
  zai: openAiCompatible('https://api.z.ai/api/paas/v4'),
  minimax: openAiCompatible('https://api.minimax.io/v1'),
  groq: openAiCompatible('https://api.groq.com/openai/v1'),
  openrouter: openAiCompatible('https://openrouter.ai/api/v1'),
  together: openAiCompatible('https://api.together.ai/v1'),
  fireworks: openAiCompatible('https://api.fireworks.ai/inference/v1'),
};
