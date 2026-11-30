<script setup lang="ts">
import { computed } from 'vue'
import { useTranslation } from '@/i18n/useTranslation'
import { getBalance } from '@/domain/balance'

const props = defineProps<{
  /** Copies coming in. */
  ins: number
  /** Copies going out. */
  outs: number
}>()

const { t } = useTranslation()
const balance = computed(() => getBalance(props.ins, props.outs))
const isOk = computed(() => balance.value.ins === balance.value.outs)
const text = computed(() => {
  const { state, ins, outs, diff } = balance.value
  return t(`matchup.balance.${state}`, { ins, outs, diff })
})
</script>

<template>
  <p class="balance" :class="isOk ? 'ok' : 'bad'" aria-live="polite">{{ text }}</p>
</template>

<style scoped>
.balance {
  font-weight: 600;
  margin: 0 0 18px;
}
.ok {
  color: var(--in);
}
.bad {
  color: var(--warn);
}
</style>
