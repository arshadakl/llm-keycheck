---
title: "OpenAI API Structure: Responses vs Chat Completions"
description: "Compare the OpenAI Responses and Chat Completions APIs: endpoints, request bodies, response shapes, output token limits and when to use each one."
pubDate: 2026-11-28
order: 2
---

OpenAI offers two main ways to generate text. The **Responses API** is the newer one. **Chat Completions** is the older format that many other providers copied.

Both use the same base URL and header:

```
Base URL:  https://api.openai.com/v1
Header:    Authorization: Bearer $OPENAI_API_KEY
```

## Responses API

`POST /v1/responses` takes an `input`, which can be a plain string or a list of messages.

```bash
curl https://api.openai.com/v1/responses \
  -H "Authorization: Bearer $OPENAI_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "'"$MODEL"'",
    "input": "Reply with OK",
    "max_output_tokens": 256,
    "store": false
  }'
```

The reply arrives in `output`, a list of typed items. A `message` item holds the text; other types include `reasoning` and `function_call`.

```json
{
  "output": [
    {
      "type": "message",
      "role": "assistant",
      "content": [{ "type": "output_text", "text": "OK" }]
    }
  ]
}
```

Do not assume the text is in `output[0]`. A reasoning model may put a reasoning item first, so search for the message items.

Responses are stored by default. Send `"store": false` if you do not want that.

## Chat Completions

`POST /v1/chat/completions` takes a list of `messages`.

```bash
curl https://api.openai.com/v1/chat/completions \
  -H "Authorization: Bearer $OPENAI_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "'"$MODEL"'",
    "messages": [{ "role": "user", "content": "Reply with OK" }],
    "max_completion_tokens": 256
  }'
```

The text is at `choices[0].message.content`.

## The differences that matter

| | Responses | Chat Completions |
| --- | --- | --- |
| Input field | `input` | `messages` |
| Output | `output` items | `choices` |
| Token limit | `max_output_tokens` | `max_completion_tokens` |
| Conversation state | Optional, via `previous_response_id` | You resend the history |
| Copied by other providers | Less often | Widely |

## Which should you use?

For new work that only targets OpenAI, use Responses: it handles reasoning models and tools better, and not every model is available through Chat Completions. If the same code must also talk to other vendors, Chat Completions is the portable choice. See [OpenAI-compatible APIs](/blog/openai-compatible-apis/).

## A note on token limits

Reasoning models spend tokens thinking before they write. If the limit is very low, you can get a successful response with no visible text. Leave some room, even for a test message.
