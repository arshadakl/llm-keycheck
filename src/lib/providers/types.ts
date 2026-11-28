/** Contracts shared by the browser and the API routes. */

export interface Model {
  id: string;
  label?: string;
}

/**
 * `valid`        the vendor answered the test message.
 * `invalid_key`  the vendor rejected the credential.
 * `restricted`   the vendor refused for billing, quota or permission reasons.
 * `inconclusive` the request failed for a reason that says nothing about the key.
 */
export type Verdict = 'valid' | 'invalid_key' | 'restricted' | 'inconclusive';

export interface TestReport {
  verdict: Verdict;
  /** HTTP status from the vendor, or null when no response arrived. */
  status: number | null;
  latencyMs: number;
  endpoint: string;
  model: string;
  /** Reply text on success, the vendor's error message otherwise. */
  detail: string;
}

export interface ModelsResponse {
  models: Model[];
}

export interface ApiError {
  error: string;
}
