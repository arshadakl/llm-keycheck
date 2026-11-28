import type { TestReport } from '@/lib/providers/types';
import type { Adapter } from './adapters/types';
import { errorMessage, send } from './http';
import { classify } from './verdict';

const TEST_PROMPT = 'Reply with the single word: OK';

export async function runTest(adapter: Adapter, apiKey: string, model: string): Promise<TestReport> {
  const request = adapter.testRequest(apiKey, model, TEST_PROMPT);
  const startedAt = performance.now();
  const report = (status: number | null, detail: string): TestReport => ({
    verdict: status === null ? 'inconclusive' : classify(status, detail),
    status,
    detail,
    model,
    endpoint: request.url,
    latencyMs: Math.round(performance.now() - startedAt),
  });

  try {
    const response = await send(request);
    const detail = response.status < 300 ? adapter.readReply(response.body).trim() : errorMessage(response);
    return report(response.status, detail);
  } catch (error) {
    const timedOut = error instanceof Error && error.name === 'TimeoutError';
    return report(null, timedOut ? 'The provider did not answer in 30 seconds.' : 'Could not reach the provider.');
  }
}
