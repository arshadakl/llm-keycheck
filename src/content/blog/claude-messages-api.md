---
title: "Claude Messages API: Headers, Request and Response"
description: "How the Claude Messages API works: the x-api-key and anthropic-version headers, required max_tokens, content blocks, stop reasons and listing models."
pubDate: 2026-11-28
order: 3
---

Anthropic's Claude models are called through the **Messages API**. It looks similar to OpenAI's chat format, with a few differences that trip people up.

## Headers

```
x-api-key: $ANTHROPIC_API_KEY
anthropic-version: 2023-06-01
content-type: application/json
```

The version header is required: leaving it out returns a 400 error. The examples here use `2023-06-01`. A newer version, `2026-10-21`, has breaking changes, including rejecting `temperature`, `top_p` and `top_k`, so read the migration guide before switching.

## A minimal request

```bash
curl https://api.anthropic.com/v1/messages \
  -H "x-api-key: $ANTHROPIC_API_KEY" \
  -H "anthropic-version: 2023-06-01" \
  -H "content-type: application/json" \
  -d '{
    "model": "'"$MODEL"'",
    "max_tokens": 256,
    "messages": [{ "role": "user", "content": "Reply with OK" }]
  }'
```

Two things differ from OpenAI:

- `max_tokens` is **required**.
- A system prompt goes in a top-level `system` field, not in a message with the `system` role.

## The response

```json
{
  "type": "message",
  "role": "assistant",
  "content": [{ "type": "text", "text": "OK" }],
  "stop_reason": "end_turn",
  "usage": { "input_tokens": 11, "output_tokens": 4 }
}
```

`content` is a list of blocks. Join the blocks whose type is `text` and ignore the types you do not handle.

## Stop reasons

Always check `stop_reason` before trusting the text.

| Value | Meaning |
| --- | --- |
| `end_turn` | The model finished. |
| `max_tokens` | The reply was cut off by your limit. |
| `stop_sequence` | One of your stop strings was produced. |
| `tool_use` | The model wants to call a tool. |
| `pause_turn` | A long turn was paused and can be continued. |
| `refusal` | The model declined. |

## Listing models

```bash
curl "https://api.anthropic.com/v1/models?limit=1000" \
  -H "x-api-key: $ANTHROPIC_API_KEY" \
  -H "anthropic-version: 2023-06-01"
```

Each entry has an `id` to use as `model` and a `display_name` for people.

## Errors

Failures return a typed object:

```json
{
  "type": "error",
  "error": { "type": "authentication_error", "message": "..." },
  "request_id": "..."
}
```

Branch on `error.type`, not on the message wording, and quote `request_id` when contacting support. See [LLM API error codes](/blog/llm-api-error-codes/) for what each status means.
