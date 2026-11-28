import { z } from 'zod';
import { PROVIDER_IDS } from '@/lib/providers/catalog';

export const credentialsSchema = z.object({
  provider: z.enum(PROVIDER_IDS),
  // Printable ASCII only: anything else cannot be sent in an HTTP header.
  apiKey: z.string().trim().min(1).max(512).regex(/^[\x21-\x7e]+$/),
});

export const testSchema = credentialsSchema.extend({
  model: z.string().trim().min(1).max(200),
});

export const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
  });

/** Returns the validated body, or a ready-made error response. */
export async function readBody<T extends z.ZodType>(request: Request, schema: T): Promise<z.infer<T> | Response> {
  // Requiring JSON forces a CORS preflight, which stops other sites calling these routes.
  if (!request.headers.get('content-type')?.startsWith('application/json')) {
    return json({ error: 'Send the request as application/json.' }, 415);
  }

  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (parsed.success) return parsed.data;

  const field = parsed.error.issues[0]?.path.join('.') || 'body';
  return json({ error: `Check the "${field}" field and try again.` }, 400);
}
