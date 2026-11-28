const TIMEOUT_MS = 30_000;

export interface VendorRequest {
  url: string;
  headers: Record<string, string>;
  body?: unknown;
}

export interface VendorResponse {
  status: number;
  body: unknown;
}

/** One request to a vendor. Throws only when no HTTP response arrives. */
export async function send({ url, headers, body }: VendorRequest): Promise<VendorResponse> {
  const response = await fetch(url, {
    method: body === undefined ? 'GET' : 'POST',
    headers: body === undefined ? headers : { ...headers, 'content-type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
    // A redirect could forward the key to a host we did not choose, so never follow one.
    // `manual` rather than `error`, which the Cloudflare runtime may reject.
    redirect: 'manual',
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });

  const text = await response.text();
  try {
    return { status: response.status, body: JSON.parse(text) };
  } catch {
    return { status: response.status, body: text };
  }
}

/** Vendors disagree on error shapes: `error.message`, `error`, `message`, `detail`. */
export function errorMessage({ status, body }: VendorResponse): string {
  const record: any = Array.isArray(body) ? body[0] : body;
  const candidates = [record?.error?.message, record?.error, record?.message, record?.detail, record];
  const message: string | undefined = candidates.find((value) => typeof value === 'string' && value.trim());

  return message?.trim().slice(0, 500) ?? `The provider returned HTTP ${status} without a message.`;
}
