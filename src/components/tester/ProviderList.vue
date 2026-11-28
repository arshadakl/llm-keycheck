<script setup lang="ts">
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { PROVIDERS, type ProviderId } from '@/lib/providers/catalog';

const selected = defineModel<ProviderId>({ required: true });
</script>

<template>
  <nav aria-label="Providers" class="panel overflow-hidden">
    <Command
      :model-value="selected"
      class="rounded-none bg-transparent"
      @update:model-value="(value) => value && (selected = value as ProviderId)"
    >
      <CommandInput placeholder="Search providers" aria-label="Search providers" />
      <CommandList class="max-h-56 p-1 lg:max-h-[34rem]">
        <CommandEmpty>No provider by that name.</CommandEmpty>
        <CommandGroup class="p-0">
          <CommandItem v-for="item in PROVIDERS" :key="item.id" :value="item.id" class="row justify-between">
            <span class="font-medium">{{ item.name }}</span>
            <span class="truncate text-xs text-muted-foreground">{{ item.family }}</span>
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </Command>
  </nav>
</template>
