<script setup lang="ts">
import { CircleAlert, CircleCheck, CircleHelp, CircleX } from '@lucide/vue';
import { computed, type Component } from 'vue';
import type { TestReport, Verdict } from '@/lib/providers/types';

const props = defineProps<{ report: TestReport | null; testing: boolean }>();

const VERDICTS: Record<Verdict, { title: string; hint: string; icon: Component; tone: string }> = {
  valid: { title: 'Key is valid', hint: 'The model answered the test message.', icon: CircleCheck, tone: 'text-success' },
  invalid_key: { title: 'Key rejected', hint: 'Check for a typo, or whether the key was revoked.', icon: CircleX, tone: 'text-destructive' },
  restricted: { title: 'Request refused', hint: 'Check billing, rate limits and the key’s permissions.', icon: CircleAlert, tone: 'text-warning' },
  inconclusive: { title: 'Could not verify', hint: 'This does not mean the key is bad. Try another model.', icon: CircleHelp, tone: 'text-muted-foreground' },
};

const view = computed(() => (props.report ? VERDICTS[props.report.verdict] : null));
</script>

<template>
  <section aria-label="Result" aria-live="polite" class="flex min-h-64 flex-col overflow-hidden rounded-lg border">
    <template v-if="report && view">
      <header class="flex items-start gap-3 border-b p-4">
        <component :is="view.icon" class="mt-0.5 size-5 shrink-0" :class="view.tone" />
        <div>
          <h2 class="font-semibold" :class="view.tone">{{ view.title }}</h2>
          <p class="text-sm text-muted-foreground">{{ view.hint }}</p>
        </div>
      </header>

      <dl class="grid grid-cols-[auto_minmax(0,1fr)] gap-x-6 gap-y-2 p-4 font-mono text-xs">
        <dt class="text-muted-foreground">request</dt>
        <dd class="break-all">POST {{ report.endpoint }}</dd>
        <dt class="text-muted-foreground">model</dt>
        <dd class="break-all">{{ report.model }}</dd>
        <dt class="text-muted-foreground">status</dt>
        <dd>{{ report.status ?? 'no response' }}</dd>
        <dt class="text-muted-foreground">time</dt>
        <dd>{{ report.latencyMs }} ms</dd>
      </dl>

      <div class="flex-1 border-t bg-background/60 p-4">
        <p class="mb-1 text-xs text-muted-foreground">{{ report.verdict === 'valid' ? 'Reply' : 'Provider message' }}</p>
        <p class="font-mono text-[13px] break-words whitespace-pre-wrap">
          {{ report.detail || 'The reply had no text. The request still succeeded.' }}
        </p>
      </div>
    </template>

    <p v-else class="m-auto max-w-56 px-4 text-center text-sm text-muted-foreground">
      {{ testing ? 'Waiting for the model to reply…' : 'The status, latency and reply of your test appear here.' }}
    </p>
  </section>
</template>
