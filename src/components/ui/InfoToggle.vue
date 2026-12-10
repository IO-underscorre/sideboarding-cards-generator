<script setup lang="ts">
import Icon from './Icon.vue'

/**
 * The "i" next to a field's label: a disclosure button that shows, or hides, an explanation the
 * parent puts in the page right after the field (`controls`), so nothing covers the form and
 * the explanation is read in its place. Esc hides it again, without closing the dialog around.
 */
defineProps<{
  /** The button's name: what it explains, e.g. "What the choices of “Cutting guides” do". */
  label: string
  /** Id of the explanation it shows and hides. */
  controls: string
}>()

/** Whether the explanation is shown. */
const open = defineModel<boolean>({ required: true })

/** Esc hides the explanation; only once it is hidden does Esc close the dialog. */
function onEscape(event: KeyboardEvent): void {
  if (!open.value) return
  event.preventDefault()
  event.stopPropagation()
  open.value = false
}
</script>

<template>
  <button
    type="button"
    class="btn quiet icon-only info"
    :aria-label="label"
    :aria-expanded="open"
    :aria-controls="controls"
    @click="open = !open"
    @keydown.escape="onEscape"
  >
    <Icon name="info" />
  </button>
</template>

<style scoped>
.info {
  width: var(--tap);
  min-height: var(--tap);
  color: var(--mute);
}
.info[aria-expanded='true'] {
  color: var(--accent);
}

/* High contrast: the open state, otherwise only told by the gold, takes the system's selection. */
@media (forced-colors: active) {
  .info[aria-expanded='true'] {
    forced-color-adjust: none;
    background: Highlight;
    color: HighlightText;
  }
}
</style>
