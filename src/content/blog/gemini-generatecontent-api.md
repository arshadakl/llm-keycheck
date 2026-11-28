---
title: "Gemini API Guide: generateContent Request and Reply"
description: "Call Google Gemini over REST: the x-goog-api-key header, generateContent request body, reading candidates, listing models and standard vs auth keys."
pubDate: 2026-11-28
order: 4
---

Gemini's REST API is shaped differently from OpenAI's. The model name goes in the URL, and text is wrapped in `contents` and `parts`.

Google now recommends its newer **Interactions API** for new projects. `generateContent` is considered legacy but remains fully supported, and a lot of existing code uses it.

## Authentication

Send the key in a header:

```
x-goog-api-key: $GEMINI_API_KEY
```

Some examples online pass `?key=...` in the URL. Avoid it: URLs are routinely written to logs.

## A minimal request

```bash
curl "https://generativelanguage.googleapis.com/v1beta/models/$MODEL:generateContent" \
  -H "x-goog-api-key: $GEMINI_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "contents": [{ "parts": [{ "text": "Reply with OK" }] }],
    "generationConfig": { "maxOutputTokens": 256 }
  }'
```

## The response

```json
{
  "candidates": [
    {
      "content": { "parts": [{ "text": "OK" }], "role": "model" },
      "finishReason": "STOP"
    }
  ],
  "usageMetadata": { "totalTokenCount": 16 }
}
```

The text is in `candidates[0].content.parts`. Join every part that has `text`. A candidate can come back with no parts, for example when the token limit is used up first, so do not index blindly.

## Listing models

```bash
curl "https://generativelanguage.googleapis.com/v1beta/models?pageSize=1000" \
  -H "x-goog-api-key: $GEMINI_API_KEY"
```

Two details:

- Names come back as `models/<id>`. Strip the prefix if you add it yourself in the URL.
- Not every model generates text. Keep those whose `supportedGenerationMethods` includes `generateContent`.

## Standard keys and auth keys

Keys created in Google AI Studio since 28 May 2026 are **authorization keys**, bound to a service account. Older **standard keys** still work only if they have restrictions applied; unrestricted standard keys are rejected. If an old key suddenly fails, check this first.

## Invalid keys return 400

With `generateContent`, a bad key produces status **400**, not 401:

```json
{
  "error": {
    "code": 400,
    "message": "API key not valid. Please pass a valid API key.",
    "status": "INVALID_ARGUMENT"
  }
}
```

## OpenAI-compatible endpoint

Gemini can also be called in OpenAI's format at `https://generativelanguage.googleapis.com/v1beta/openai/` with a Bearer token. It is handy when you already have [OpenAI-style code](/blog/openai-compatible-apis/).
