<script setup lang="ts">
import { ArrowUpRight, Eye, EyeOff } from '@lucide/vue';
import { ref } from 'vue';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { Provider } from '@/lib/providers/catalog';

defineProps<{ provider: Provider; loading: boolean }>();
defineEmits<{ submit: [] }>();

const apiKey = defineModel<string>({ required: true });
const visible = ref(false);
</script>

<template>
  <form class="space-y-2" @submit.prevent="$emit('submit')">
    <div class="flex items-center justify-between gap-3">
      <Label for="api-key">{{ provider.name }} API key</Label>
      <a
        :href="provider.keysUrl"
        target="_blank"
        rel="noreferrer"
        class="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
      >
        Get a key <ArrowUpRight class="size-3" />
      </a>
    </div>

    <div class="flex flex-col gap-2 sm:flex-row">
      <div class="relative flex-1">
        <Input
          id="api-key"
          v-model="apiKey"
          :type="visible ? 'text' : 'password'"
          :placeholder="provider.keyPrefix ? `${provider.keyPrefix}…` : 'Paste your key'"
          autocomplete="off"
          spellcheck="false"
          class="h-10 pr-10 font-mono"
        />
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          class="absolute top-1 right-1 text-muted-foreground"
          :aria-label="visible ? 'Hide key' : 'Show key'"
          @click="visible = !visible"
        >
          <EyeOff v-if="visible" />
          <Eye v-else />
        </Button>
      </div>
      <Button type="submit" variant="secondary" size="lg" :disabled="!apiKey.trim() || loading">
        {{ loading ? 'Loading models…' : 'Load models' }}
      </Button>
    </div>
  </form>
</template>
