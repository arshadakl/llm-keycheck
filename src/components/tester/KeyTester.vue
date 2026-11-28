<script setup lang="ts">
import { Button } from '@/components/ui/button';
import { useKeyTester } from '@/composables/useKeyTester';
import ApiKeyField from './ApiKeyField.vue';
import ModelPicker from './ModelPicker.vue';
import ProviderList from './ProviderList.vue';
import TestResult from './TestResult.vue';

const { providerId, provider, apiKey, model, models, report, error, pending, loadModels, testKey } = useKeyTester();
</script>

<template>
  <div class="grid items-start gap-4 lg:grid-cols-[17rem_minmax(0,1fr)]">
    <ProviderList v-model="providerId" />

    <div class="panel min-w-0">
      <div class="border-b p-4 sm:p-5">
        <ApiKeyField v-model="apiKey" :provider="provider" :loading="pending === 'models'" @submit="loadModels" />
        <p v-if="error" role="alert" class="mt-3 text-sm break-words text-destructive">{{ error }}</p>
      </div>

      <div class="grid gap-5 p-4 sm:p-5 md:grid-cols-2">
        <div class="min-w-0 space-y-3">
          <ModelPicker v-model="model" :models="models" :loading="pending === 'models'" />
          <Button size="lg" class="w-full" :disabled="!apiKey.trim() || !model.trim() || pending !== null" @click="testKey">
            {{ pending === 'test' ? 'Testing…' : 'Test key' }}
          </Button>
          <p class="text-xs text-muted-foreground">Sends one short message, which your provider may bill.</p>
        </div>

        <TestResult :report="report" :testing="pending === 'test'" />
      </div>
    </div>
  </div>
</template>
