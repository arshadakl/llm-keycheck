import { errorMessage, send, type VendorRequest, type VendorResponse } from '../http';

export class VendorError extends Error {
  constructor(readonly response: VendorResponse) {
    super(errorMessage(response));
  }
}

export async function getJson<T>(request: VendorRequest): Promise<T> {
  const response = await send(request);
  if (response.status >= 300) throw new VendorError(response);
  return response.body as T;
}

export const bearer = (apiKey: string) => ({ authorization: `Bearer ${apiKey}` });

// Model lists mix chat models with ones a text message cannot exercise.
const NON_CHAT = /embed|whisper|transcri|tts|speech|audio|realtime|dall-e|image|video|sora|moderation|rerank|guard/i;

export const isChatModel = (id: string) => !NON_CHAT.test(id);
