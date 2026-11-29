<script setup lang="ts">
import { useRegisterSW } from 'virtual:pwa-register/vue'
import { watch } from 'vue'
import { useTranslation } from '@/i18n/useTranslation'
import { useToast } from '@/composables/useToast'
import { useDecksStore } from '@/stores/decks'

/** An app left open for days still hears about new versions. */
const UPDATE_CHECK_MS = 60 * 60 * 1000

const { t } = useTranslation()
const store = useDecksStore()
const { show } = useToast()

const { needRefresh, offlineReady, updateServiceWorker } = useRegisterSW({
  onRegisteredSW(_url, registration) {
    if (!registration) return
    setInterval(() => {
      if (navigator.onLine) void registration.update()
    }, UPDATE_CHECK_MS)
  },
})

watch(offlineReady, (ready) => {
  if (!ready) return
  show(t('toast.offlineReady'))
  offlineReady.value = false
})

async function update(): Promise<void> {
  await store.saveNow()
  await updateServiceWorker()
}
</script>

<template>
  <div v-if="needRefresh" class="update on-dark" role="status">
    <span>{{ t('update.available') }}</span>
    <div class="row">
      <button type="button" class="btn primary" @click="update">{{ t('update.reload') }}</button>
      <button type="button" class="btn" @click="needRefresh = false">
        {{ t('update.later') }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.update {
  position: fixed;
  right: 16px;
  bottom: 16px;
  z-index: 10;
  max-width: calc(100vw - 32px);
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  padding: 12px 12px 12px 16px;
  border-radius: 12px;
  background: var(--dark-surface);
  box-shadow: 0 10px 30px rgb(0 0 0 / 0.3);
}
</style>
