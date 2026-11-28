---
title: "LLM API Error Codes: Fixing 401, 403 and 429"
description: "What 400, 401, 402, 403, 404, 429 and 5xx errors mean in OpenAI, Claude, Gemini and DeepSeek APIs, how to fix each one and which are safe to retry."
pubDate: 2026-11-28
order: 6
---

Most LLM API failures can be diagnosed from the HTTP status and the error body. The first question is always whether retrying can help.

## Quick reference

| Status | Typical cause | Retry? |
| --- | --- | --- |
| 400 | Malformed request or unsupported parameter | No, fix the request |
| 401 | Missing, wrong or revoked key | No |
| 402 | Balance or billing problem | No, add credit |
| 403 | Key lacks permission | No |
| 404 | Unknown model or URL | No |
| 429 | Rate limit or quota | Sometimes |
| 500, 503, 529 | Provider problem or overload | Yes, with backoff |

## 401: the key was not accepted

Check for stray spaces or line breaks, confirm the key belongs to the provider you are calling, and confirm it has not been revoked. Check the header name too: OpenAI-style APIs use `Authorization: Bearer`, [Claude](/blog/claude-messages-api/) uses `x-api-key`, and [Gemini](/blog/gemini-generatecontent-api/) uses `x-goog-api-key`.

## 400: not always your payload

Some providers use 400 for account problems. Gemini's `generateContent` returns 400 for an invalid key, and Claude can return it when a spend limit is reached. Read the message before debugging your JSON.

## 402 and 403

A 402 means money: DeepSeek uses it for insufficient balance, and Gemini for depleted prepay credit. A 403 means the key is recognised but not allowed to use that resource. Check project permissions, model access and any key restrictions.

## 429: two different problems

A 429 can mean you are sending too fast, or that a quota or spending cap is exhausted. Only the first is fixed by waiting.

- Read the error code or message to tell them apart.
- If the response has a `Retry-After` header, wait at least that long.
- Otherwise use exponential backoff with some randomness, and cap the number of attempts.

```ts
async function withRetry(send: () => Promise<Response>, attempts = 4) {
  for (let attempt = 0; ; attempt++) {
    const response = await send();
    const retryable = response.status === 429 || response.status >= 500;
    if (!retryable || attempt === attempts - 1) return response;

    const after = Number(response.headers.get('retry-after'));
    const delay = after > 0 ? after * 1000 : 2 ** attempt * 1000 + Math.random() * 500;
    await new Promise((resolve) => setTimeout(resolve, delay));
  }
}
```

This retries every 429. In production, stop early when the error body says the problem is quota or billing.

## 5xx: the provider's side

Retry with backoff, check the provider's status page, and consider a fallback model if the error persists.

## Is it the key at all?

If you are unsure, take your application out of the picture and [test the key directly](/blog/check-ai-api-key/). A single clean request shows whether the problem is the credential or your code.
