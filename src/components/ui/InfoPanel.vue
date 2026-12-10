<script setup lang="ts">
import { useTranslation } from '@/i18n/useTranslation'

/**
 * The explanation an `InfoToggle` shows, in the page under its field. With `choices` it lists
 * what every choice of a select does, the chosen one marked; otherwise it shows its slot. The
 * field's hint says the same as the chosen choice, so the parent hides the hint while the panel
 * is open: kept in the page, it still describes the field.
 */
defineProps<{
  /** Id that the `InfoToggle`'s `controls` points at. */
  id: string
  /** Whether it is shown: the `InfoToggle`'s model. */
  open: boolean
  /** The choices of a select, in its order: their name, what they do, and whether chosen. */
  choices?: readonly { name: string; text: string; current?: boolean }[]
}>()

defineSlots<{
  /** Free text, when the explanation isn't a list of choices. */
  default?: () => unknown
}>()

const { t } = useTranslation()
</script>

<template>
  <div v-show="open" :id="id" class="info-panel">
    <dl v-if="choices">
      <div v-for="choice in choices" :key="choice.name" :class="{ current: choice.current }">
        <dt>
          {{ choice.name }}
          <span v-if="choice.current" class="chosen">{{ t('app.chosen') }}</span>
        </dt>
        <dd>{{ choice.text }}</dd>
      </div>
    </dl>
    <slot />
  </div>
</template>

<style scoped>
/* Set apart from the form by a gold bar on its left, the colour of the open "i". */
.info-panel {
  display: grid;
  gap: 8px;
  padding: 10px 12px;
  border-left: 3px solid var(--accent);
  border-radius: 0 var(--radius) var(--radius) 0;
  background: var(--accent-soft);
  font-size: 14px;
}
.info-panel :deep(p) {
  margin: 0;
}

dl {
  display: grid;
  gap: 8px;
  margin: 0;
}
dt {
  font-weight: 600;
}
dd {
  margin: 0;
}
/* The chosen one says so in words, after its name. */
.chosen {
  margin-inline-start: 6px;
  padding: 0 8px;
  border: 1px solid currentColor;
  border-radius: 999px;
  font-weight: 400;
  white-space: nowrap;
}
</style>
