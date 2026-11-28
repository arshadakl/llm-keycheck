/** The two API endpoints, written against web `Request`/`Response` so any host can mount them. */
import { VendorError } from './adapters/shared';
import { credentialsSchema, json, readBody, testSchema } from './api';
import { ADAPTERS } from './registry';
import { runTest } from './run-test';

export async function handleModels(request: Request): Promise<Response> {
  const input = await readBody(request, credentialsSchema);
  if (input instanceof Response) return input;

  // Never log `input`: it holds the key.
  try {
    const models = await ADAPTERS[input.provider].listModels(input.apiKey);
    return json({ models: models.sort((a, b) => a.id.localeCompare(b.id)) });
  } catch (error) {
    // Only pass through vendor error statuses; anything else is a bad gateway.
    return error instanceof VendorError
      ? json({ error: error.message }, error.response.status >= 400 ? error.response.status : 502)
      : json({ error: 'Could not read the model list from the provider.' }, 502);
  }
}

export async function handleTest(request: Request): Promise<Response> {
  const input = await readBody(request, testSchema);
  if (input instanceof Response) return input;

  return json(await runTest(ADAPTERS[input.provider], input.apiKey, input.model));
}
