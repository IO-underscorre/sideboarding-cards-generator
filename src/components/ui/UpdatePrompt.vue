<script setup lang="ts">
import { useRegisterSW } from 'virtual:pwa-register/vue'
import { useId, watch } from 'vue'
import { useTranslation } from '@/i18n/useTranslation'
import { announce } from '@/composables/useAnnouncer'
import { useToast } from '@/composables/useToast'
import { saveNow } from '@/stores/autosave'

/** An app left open for days still hears about new versions. */
const UPDATE_CHECK_MS = 60 * 60 * 1000

const { t } = useTranslation()
const { show } = useToast()
const message = useId()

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

// The banner appears with its text already in it, which screen readers would not read out.
watch(needRefresh, (available) => {
  if (available) announce(t('update.announce'))
})

async function update(): Promise<void> {
  await saveNow()
  await updateServiceWorker()
}
</script>

<template>
  <!-- A region named by its message, so it can be found among the page's landmarks. -->
  <section v-if="needRefresh" class="update inverse" :aria-labelledby="message">
    <span :id="message">{{ t('update.available') }}</span>
    <div class="row">
      <button type="button" class="btn primary" @click="update">{{ t('update.reload') }}</button>
      <button type="button" class="btn" @click="needRefresh = false">
        {{ t('update.later') }}
      </button>
    </div>
  </section>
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
}
</style>
