import { afterEach, describe, expect, it, vi } from 'vitest';
import { PROVIDER_IDS } from '@/lib/providers/catalog';
import { handleModels, handleTest } from '@/lib/server/handlers';
import { errorMessage } from '@/lib/server/http';
import { ADAPTERS } from '@/lib/server/registry';
import { runTest } from '@/lib/server/run-test';
import { classify } from '@/lib/server/verdict';

const respond = (status: number, body: unknown) =>
  vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify(body), { status })));

const post = (body: unknown) =>
  new Request('http://x/api', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });

afterEach(() => vi.unstubAllGlobals());

describe('classify', () => {
  it.each([
    [200, '', 'valid'],
    [401, 'Unauthorized', 'invalid_key'],
    [400, 'Incorrect API key provided.', 'invalid_key'],
    [400, 'API key not valid. Please pass a valid API key.', 'invalid_key'],
    [400, 'Unsupported parameter', 'inconclusive'],
    [402, 'Insufficient Balance', 'restricted'],
    [429, 'Rate limit', 'restricted'],
    [404, 'Model not found', 'inconclusive'],
    [500, 'Oops', 'inconclusive'],
  ] as const)('%i %s -> %s', (status, message, verdict) => {
    expect(classify(status, message)).toBe(verdict);
  });
});

describe('errorMessage', () => {
  it.each([{ error: { message: 'nope' } }, { error: 'nope' }, { message: 'nope' }, { detail: 'nope' }])(
    'reads %o',
    (body) => expect(errorMessage({ status: 400, body })).toBe('nope'),
  );
});

describe('adapters', () => {
  it.each(PROVIDER_IDS)('%s sends the key in a header, never in the URL', (id) => {
    const request = ADAPTERS[id].testRequest('secret-key', 'some-model', 'hi');
    expect(request.url).toMatch(/^https:\/\//);
    expect(request.url).not.toContain('secret-key');
    expect(JSON.stringify(request.headers)).toContain('secret-key');
  });

  it.each([
    ['openai', { output: [{ type: 'reasoning' }, { content: [{ text: 'OK' }] }] }],
    ['anthropic', { content: [{ type: 'text', text: 'OK' }] }],
    ['gemini', { candidates: [{ content: { parts: [{ text: 'OK' }] } }] }],
    ['deepseek', { choices: [{ message: { content: 'OK' } }] }],
  ] as const)('%s reads the reply and reports a valid key', async (id, body) => {
    respond(200, body);
    await expect(runTest(ADAPTERS[id], 'k', 'm')).resolves.toMatchObject({ verdict: 'valid', detail: 'OK' });
  });

  it('does not follow or trust a redirect', async () => {
    respond(302, {});
    await expect(runTest(ADAPTERS.openai, 'k', 'm')).resolves.toMatchObject({ verdict: 'inconclusive', status: 302 });
    expect(fetch).toHaveBeenCalledWith(expect.any(String), expect.objectContaining({ redirect: 'manual' }));
    const response = await handleModels(post({ provider: 'openai', apiKey: 'k' }));
    expect(response.status).toBe(502);
  });

  it('rejects non-JSON requests', async () => {
    const response = await handleTest(new Request('http://x/api/test', { method: 'POST', body: 'a=1' }));
    expect(response.status).toBe(415);
  });

  it('reports an unreachable provider as inconclusive', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => Promise.reject(new TypeError('fetch failed'))));
    await expect(runTest(ADAPTERS.openai, 'k', 'm')).resolves.toMatchObject({ verdict: 'inconclusive', status: null });
  });
});
