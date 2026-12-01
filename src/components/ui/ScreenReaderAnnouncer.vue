<script setup lang="ts">
import { useAnnouncer } from '@/composables/useAnnouncer'

/**
 * The live region that reads out `announce()` messages. It is in the page from the start, and
 * empty, because screen readers only read changes to a region they already know about.
 */
const { message } = useAnnouncer()
</script>

<template>
  <div class="sr-only" role="status">{{ message }}</div>
</template>
