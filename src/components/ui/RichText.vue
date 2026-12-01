<script setup lang="ts">
import { Translation } from 'vue-i18n'
import type { MessageKey } from '@/i18n/schema'

/**
 * A message with links or other elements in its `{placeholders}`: each one is filled by the slot
 * of the same name. vue-i18n's own <i18n-t> takes any key; this one, like `t()`, only takes keys
 * that exist, so a typo fails the type check.
 */
defineProps<{
  /** The message, e.g. "about.intro". */
  keypath: MessageKey
  /** The element it is rendered as. */
  tag?: string
}>()

defineSlots<{
  /** One slot per placeholder, named after it. */
  [placeholder: string]: () => unknown
}>()
</script>

<template>
  <Translation :keypath="keypath" :tag="tag ?? 'p'" scope="global">
    <template v-for="(_, name) in $slots" #[name]>
      <slot :name="name" />
    </template>
  </Translation>
</template>
