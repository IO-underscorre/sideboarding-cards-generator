<script setup lang="ts">
import { computed } from 'vue'
import { useBalanceText } from '@/composables/useBalanceText'

const props = defineProps<{
  /** Copies coming in. */
  ins: number
  /** Copies going out. */
  outs: number
}>()

const balanceText = useBalanceText()
const isOk = computed(() => props.ins === props.outs)
const text = computed(() => balanceText(props.ins, props.outs))
</script>

<template>
  <!-- Not a live region: each change to the plan is read out once, with the card it was about. -->
  <p class="balance" :class="isOk ? 'ok' : 'bad'">{{ text }}</p>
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
