<script setup lang="ts">
import { computed } from 'vue'
import { useBalanceText } from '@/composables/useBalanceText'
import Icon from '@/components/ui/Icon.vue'

/**
 * Under the plan: whether as many copies come in as go out, in words, with a tick when they do
 * (or when nothing has changed yet) and a warning sign when they don't, so that neither the
 * colour nor the icon alone tells it.
 */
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
  <p class="balance" :class="isOk ? 'ok' : 'bad'">
    <Icon :name="isOk ? 'check_circle' : 'warning'" />
    <span>{{ text }}</span>
  </p>
</template>

<style scoped>
/* The icon sits on the first line of the text, which wraps beside it. */
.balance {
  display: flex;
  align-items: flex-start;
  gap: 6px;
  margin: 0 0 18px;
  font-weight: 600;
}
.balance .icon {
  margin-top: 0.125em;
}
.ok {
  color: var(--in);
}
.bad {
  color: var(--warn);
}
</style>
