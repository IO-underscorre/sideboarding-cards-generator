<script setup lang="ts">
import { useTranslation } from '@/i18n/useTranslation'
import { useToast } from '@/composables/useToast'
import { useDecksStore } from '@/stores/decks'

const { t } = useTranslation()
const store = useDecksStore()
const { toast, hide } = useToast()

function undo(): void {
  store.undo()
  hide()
}
</script>

<template>
  <!-- Always in the DOM so screen readers pick up the live region. -->
  <div class="toast on-dark" :hidden="!toast.visible">
    <span role="status">{{ toast.visible ? toast.message : '' }}</span>
    <button v-if="toast.undoable" type="button" class="btn" @click="undo">
      {{ t('toast.undo') }}
    </button>
  </div>
</template>

<style scoped>
.toast {
  position: fixed;
  left: 50%;
  bottom: 20px;
  transform: translateX(-50%);
  z-index: 9;
  max-width: calc(100vw - 32px);
  min-height: 52px;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 8px 8px 16px;
  border-radius: 12px;
  background: var(--dark-surface);
  box-shadow: 0 10px 30px rgb(0 0 0 / 0.3);
}
</style>
