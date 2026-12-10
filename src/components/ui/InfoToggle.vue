<script setup lang="ts">
import Icon from './Icon.vue'

/**
 * The "i" right after a field's label: a disclosure button that shows, or hides, an explanation
 * the parent puts in the page right under the label (an `InfoPanel`, by `controls`), so nothing
 * covers the form and the explanation is read in its place. Esc hides it again, without closing
 * the dialog around. Inside a `.label-info` row, next to the label's text, it keeps the row as
 * tall as the text.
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
/*
  A 44px target (--tap), round. The negative margins keep the label's row as tall as its text
  (24px), so that a field with an "i" lines up with one without: the button spills 10px over the
  room above and below the row, and stays on top there.
*/
.btn.info {
  position: relative;
  z-index: 1;
  flex: none;
  width: var(--tap);
  height: var(--tap);
  min-height: var(--tap);
  margin-block: -10px;
  border-radius: 50%;
  font-size: 18px;
  color: var(--mute);
}
/*
  Open, it takes the gold and the tint of the panel it shows, which appears right under the label
  and tells the state by itself.
*/
.btn.info[aria-expanded='true'],
.btn.quiet.info[aria-expanded='true']:hover {
  color: var(--accent);
  background: var(--accent-soft);
  border-color: transparent;
  box-shadow: none;
}

/* High contrast: the open state takes the system's selection. */
@media (forced-colors: active) {
  .btn.info[aria-expanded='true'] {
    forced-color-adjust: none;
    background: Highlight;
    color: HighlightText;
  }
}
</style>
