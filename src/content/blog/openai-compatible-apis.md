---
title: "OpenAI-Compatible APIs: Base URLs for 12 Providers"
description: "Base URLs for DeepSeek, Grok, Mistral, Groq, OpenRouter, Qwen, Kimi and more OpenAI-compatible APIs, with one request that works across all of them."
pubDate: 2026-11-28
order: 5
---

Many providers accept the same request format as OpenAI's [Chat Completions](/blog/openai-api-structure/). Switching between them is mostly a matter of changing the base URL, the key and the model ID.

## Base URLs

| Provider | Base URL |
| --- | --- |
| xAI (Grok) | `https://api.x.ai/v1` |
| DeepSeek | `https://api.deepseek.com` |
| Mistral | `https://api.mistral.ai/v1` |
| Alibaba Qwen (international) | `https://dashscope-intl.aliyuncs.com/compatible-mode/v1` |
| Moonshot (Kimi) | `https://api.moonshot.ai/v1` |
| Z.ai (GLM) | `https://api.z.ai/api/paas/v4` |
| MiniMax | `https://api.minimax.io/v1` |
| Groq | `https://api.groq.com/openai/v1` |
| OpenRouter | `https://openrouter.ai/api/v1` |
| Together AI | `https://api.together.ai/v1` |
| Fireworks AI | `https://api.fireworks.ai/inference/v1` |
| Cohere | `https://api.cohere.ai/compatibility/v1` |

Qwen, Kimi, GLM and MiniMax run separate regional platforms. The URLs above are the international ones, and a key from one region may not work on another.

## One request, many providers

```bash
curl "$BASE_URL/chat/completions" \
  -H "Authorization: Bearer $API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "'"$MODEL"'",
    "messages": [{ "role": "user", "content": "Reply with OK" }],
    "max_tokens": 256
  }'
```

The reply is at `choices[0].message.content`.

With the official OpenAI SDK, set the base URL:

```ts
import OpenAI from 'openai';

const client = new OpenAI({
  apiKey: process.env.DEEPSEEK_API_KEY,
  baseURL: 'https://api.deepseek.com',
});
```

## "Compatible" does not mean identical

Expect differences in these places:

- **Model IDs.** Every provider has its own. Routers and hosts often prefix them with the maker's name.
- **Parameters.** Some are ignored or rejected. Token limits may be called `max_tokens` or `max_completion_tokens`.
- **Model lists.** Most return `{ "data": [...] }` from `GET /models`, but Together AI returns a bare array, and Cohere's native list is at `https://api.cohere.com/v1/models`.
- **Public lists.** OpenRouter's model list does not require a valid key, so it cannot be used to check one.
- **Errors.** The error body shape varies. Rely on the HTTP status first.

## Test before you switch

Run one real request with the new key and model before changing production settings. Here is [how to check a key properly](/blog/check-ai-api-key/).
