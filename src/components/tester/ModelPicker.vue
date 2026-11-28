<script setup lang="ts">
import { Check } from '@lucide/vue';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { Model } from '@/lib/providers/types';

defineProps<{ models: Model[]; loading: boolean }>();

const selected = defineModel<string>({ required: true });
</script>

<template>
  <section class="space-y-3" aria-label="Model">
    <div class="space-y-2">
      <Label for="model-id">Model ID</Label>
      <Input
        id="model-id"
        :model-value="selected"
        class="h-10 font-mono"
        spellcheck="false"
        placeholder="Pick below or type an ID"
        @update:model-value="(value) => (selected = String(value))"
      />
    </div>

    <div class="overflow-hidden rounded-lg border">
      <Command
        v-if="models.length"
        :model-value="selected"
        class="rounded-none bg-transparent"
        @update:model-value="(value) => value && (selected = String(value))"
      >
        <CommandInput :placeholder="`Search ${models.length} models`" aria-label="Search models" />
        <CommandList class="max-h-72 p-1">
          <CommandEmpty>No model matches. Type its ID above instead.</CommandEmpty>
          <CommandGroup class="p-0">
            <CommandItem v-for="model in models" :key="model.id" :value="model.id" class="row" :title="model.label">
              <span class="truncate font-mono text-[13px]">{{ model.id }}</span>
              <Check v-if="model.id === selected" class="ml-auto text-primary!" />
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>

      <p v-else class="px-4 py-10 text-center text-sm text-muted-foreground" aria-live="polite">
        {{ loading ? 'Asking the provider for its models…' : 'Load models to browse what your key can reach.' }}
      </p>
    </div>
  </section>
</template>
