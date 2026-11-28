import { computed, ref, shallowRef, watch } from 'vue';
import { PROVIDERS, type Provider, type ProviderId } from '@/lib/providers/catalog';
import type { ApiError, Model, ModelsResponse, TestReport } from '@/lib/providers/types';

async function post<T>(path: string, body: unknown, signal: AbortSignal): Promise<T> {
  const response = await fetch(path, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
    signal,
  });
  const payload = await response.json();
  if (!response.ok) throw new Error((payload as ApiError).error);
  return payload as T;
}

/** All tester state. The key lives in memory only and is never persisted. */
export function useKeyTester() {
  const providerId = ref<ProviderId>(PROVIDERS[0].id);
  const apiKey = ref('');
  const model = ref('');
  const models = shallowRef<Model[]>([]);
  const report = shallowRef<TestReport | null>(null);
  const error = ref('');
  const pending = ref<'models' | 'test' | null>(null);

  const provider = computed<Provider>(() => PROVIDERS.find(({ id }) => id === providerId.value)!);
  const credentials = () => ({ provider: providerId.value, apiKey: apiKey.value.trim() });

  let inFlight: AbortController | null = null;

  /** Drops the pending request so a late answer cannot land on different input. */
  function cancel() {
    inFlight?.abort();
    inFlight = null;
    pending.value = null;
  }

  async function run(kind: 'models' | 'test', task: (signal: AbortSignal) => Promise<void>) {
    cancel();
    const controller = (inFlight = new AbortController());
    pending.value = kind;
    error.value = '';

    try {
      await task(controller.signal);
    } catch (cause) {
      if (!controller.signal.aborted) {
        error.value = cause instanceof Error ? cause.message : 'The request failed.';
      }
    } finally {
      if (inFlight === controller) pending.value = null;
    }
  }

  function loadModels() {
    if (!credentials().apiKey) return;
    return run('models', async (signal) => {
      const result = await post<ModelsResponse>('/api/models', credentials(), signal);
      models.value = result.models;
    });
  }

  function testKey() {
    if (!credentials().apiKey || !model.value.trim()) return;
    report.value = null;
    return run('test', async (signal) => {
      report.value = await post<TestReport>('/api/test', { ...credentials(), model: model.value.trim() }, signal);
    });
  }

  // A key belongs to one vendor: switching must never send it to another.
  watch(providerId, () => {
    apiKey.value = '';
    model.value = '';
  });

  watch([providerId, apiKey], () => {
    cancel();
    models.value = [];
    report.value = null;
    error.value = '';
  });

  // A report describes one model; picking another makes it stale.
  watch(model, () => {
    if (pending.value === 'test') cancel();
    report.value = null;
  });

  return { providerId, provider, apiKey, model, models, report, error, pending, loadModels, testKey };
}
