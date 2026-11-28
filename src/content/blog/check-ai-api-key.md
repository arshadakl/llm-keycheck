---
title: "How to Check If an AI API Key Is Valid (curl Examples)"
description: "Check an OpenAI, Claude, Gemini or DeepSeek API key from your terminal with curl, and learn why listing models alone does not prove the key will work."
pubDate: 2026-11-28
order: 1
---

An API key can fail for several reasons: it was mistyped, revoked, belongs to an account with no credit, or lacks permission for the model you want. A good check separates these cases.

## Step 1: list models

Listing models is quick and does not generate any text. Store the key in an environment variable first, so it stays out of your shell history and scripts.

### OpenAI

```bash
curl https://api.openai.com/v1/models \
  -H "Authorization: Bearer $OPENAI_API_KEY"
```

### Anthropic (Claude)

```bash
curl https://api.anthropic.com/v1/models \
  -H "x-api-key: $ANTHROPIC_API_KEY" \
  -H "anthropic-version: 2023-06-01"
```

### Google Gemini

```bash
curl https://generativelanguage.googleapis.com/v1beta/models \
  -H "x-goog-api-key: $GEMINI_API_KEY"
```

### DeepSeek

```bash
curl https://api.deepseek.com/models \
  -H "Authorization: Bearer $DEEPSEEK_API_KEY"
```

## Step 2: send one real message

A successful model list is not the end of the check. It does not show whether the account can pay for a request, and some routers publish their model list to anyone, with or without a key. Send a tiny message to a model from the list:

```bash
curl https://api.openai.com/v1/responses \
  -H "Authorization: Bearer $OPENAI_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"model": "'"$MODEL"'", "input": "Reply with OK"}'
```

Set `MODEL` to an ID returned in step 1. The request shape differs by provider: see the guides for [Claude](/blog/claude-messages-api/), [Gemini](/blog/gemini-generatecontent-api/) and [OpenAI-compatible providers](/blog/openai-compatible-apis/).

## Read the status code

Add `-i` to any command to see the HTTP status.

| Status | What it usually means |
| --- | --- |
| 200 | The key works for this request. |
| 401 | The key is missing, wrong or revoked. |
| 402 or 429 | Billing, quota or rate limit. The key itself may be fine. |
| 403 | The key is real but not allowed to do this. |
| 404 | Often a wrong model ID or URL, not a bad key. |

Gemini's `generateContent` reports an invalid key as **400** with the reason `API_KEY_INVALID`, so read the error message too. The [error code guide](/blog/llm-api-error-codes/) covers each case.

## Keep the key safe while testing

- Never put a key in a URL. URLs end up in logs.
- Never ship a key in browser or mobile app code.
- Revoke a key straight away if it has been committed or pasted somewhere public. Deleting the commit is not enough.
