import type { Verdict } from '@/lib/providers/types';

// xAI and Gemini report a bad key as HTTP 400, so the status alone is not enough.
const BAD_KEY = /(incorrect|invalid) api[ _-]?key|api[ _-]?key (is )?(not valid|invalid)/i;

export function classify(status: number, message: string): Verdict {
  if (status >= 200 && status < 300) return 'valid';
  if (status === 401 || (status === 400 && BAD_KEY.test(message))) return 'invalid_key';
  if (status === 402 || status === 403 || status === 429) return 'restricted';
  return 'inconclusive';
}
