import type { Model } from '@/lib/providers/types';
import type { VendorRequest } from '../http';

/** Everything that differs between vendors. Only `listModels` performs I/O. */
export interface Adapter {
  listModels(apiKey: string): Promise<Model[]>;
  testRequest(apiKey: string, model: string, prompt: string): VendorRequest;
  readReply(body: unknown): string;
}

/** Generous enough for reasoning models, which spend tokens before replying. */
export const MAX_OUTPUT_TOKENS = 256;
