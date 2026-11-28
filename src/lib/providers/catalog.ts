/**
 * Client-safe provider metadata. Endpoints and request shapes live in
 * `lib/server/registry.ts`, so nothing here is needed to talk to a vendor.
 */
export const PROVIDERS = [
  { id: 'openai', name: 'OpenAI', family: 'GPT', keyPrefix: 'sk-', keysUrl: 'https://platform.openai.com/api-keys' },
  { id: 'anthropic', name: 'Anthropic', family: 'Claude', keyPrefix: 'sk-ant-', keysUrl: 'https://platform.claude.com/settings/keys' },
  { id: 'gemini', name: 'Google', family: 'Gemini', keyPrefix: 'AIza', keysUrl: 'https://aistudio.google.com/apikey' },
  { id: 'xai', name: 'xAI', family: 'Grok', keyPrefix: 'xai-', keysUrl: 'https://console.x.ai' },
  { id: 'deepseek', name: 'DeepSeek', family: 'DeepSeek', keyPrefix: 'sk-', keysUrl: 'https://platform.deepseek.com/api_keys' },
  { id: 'mistral', name: 'Mistral', family: 'Mistral', keyPrefix: '', keysUrl: 'https://console.mistral.ai/api-keys' },
  { id: 'qwen', name: 'Alibaba', family: 'Qwen (intl.)', keyPrefix: 'sk-', keysUrl: 'https://modelstudio.console.alibabacloud.com' },
  { id: 'moonshot', name: 'Moonshot', family: 'Kimi', keyPrefix: 'sk-', keysUrl: 'https://platform.moonshot.ai' },
  { id: 'zai', name: 'Z.ai', family: 'GLM', keyPrefix: '', keysUrl: 'https://z.ai/manage-apikey/apikey-list' },
  { id: 'minimax', name: 'MiniMax', family: 'MiniMax', keyPrefix: '', keysUrl: 'https://platform.minimax.io' },
  { id: 'cohere', name: 'Cohere', family: 'Command', keyPrefix: '', keysUrl: 'https://dashboard.cohere.com/api-keys' },
  { id: 'groq', name: 'Groq', family: 'Open models', keyPrefix: 'gsk_', keysUrl: 'https://console.groq.com/keys' },
  { id: 'openrouter', name: 'OpenRouter', family: 'Router', keyPrefix: 'sk-or-', keysUrl: 'https://openrouter.ai/keys' },
  { id: 'together', name: 'Together', family: 'Open models', keyPrefix: '', keysUrl: 'https://api.together.ai/settings/api-keys' },
  { id: 'fireworks', name: 'Fireworks', family: 'Open models', keyPrefix: 'fw_', keysUrl: 'https://fireworks.ai/account/api-keys' },
] as const;

export type Provider = (typeof PROVIDERS)[number];
export type ProviderId = Provider['id'];

export const PROVIDER_IDS = PROVIDERS.map((provider) => provider.id) as [ProviderId, ...ProviderId[]];
