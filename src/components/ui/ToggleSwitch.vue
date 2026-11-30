<script setup lang="ts">
import { useId } from 'vue'

/**
 * An on/off switch: a native checkbox with the switch role, so Space flips it and it is read
 * out as on or off. Its visible text is short ("On the card"); `labelledby` points at the name
 * of what it turns on and off, which is read out first ("Subtitle, On the card").
 */
defineProps<{
  /** The visible text after the switch. */
  label: string
  /** Id of the element that names what the switch controls. */
  labelledby?: string
}>()

/** Whether the switch is on. */
const on = defineModel<boolean>({ required: true })
const text = useId()
</script>

<template>
  <label class="switch">
    <input
      v-model="on"
      type="checkbox"
      role="switch"
      class="sr-only"
      :aria-labelledby="labelledby ? `${labelledby} ${text}` : undefined"
    />
    <span class="track" aria-hidden="true" />
    <span :id="text" class="text">{{ label }}</span>
  </label>
</template>

<style scoped>
.switch {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  font-weight: 600;
  color: var(--mute);
  cursor: pointer;
  user-select: none;
}

/* Off: an outlined track with a muted knob on the left. On: gold, the knob on the right. */
.track {
  position: relative;
  flex: none;
  width: 36px;
  height: 20px;
  border: 1px solid var(--line-strong);
  border-radius: 999px;
  background: var(--control);
  transition:
    background-color 0.15s,
    border-color 0.15s;
}
.track::after {
  content: '';
  position: absolute;
  top: 2px;
  left: 2px;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: var(--mute);
  transition:
    translate 0.15s,
    background-color 0.15s;
}
.switch:hover .track {
  border-color: var(--line-hover);
}
input:checked + .track {
  background: var(--accent);
  border-color: var(--accent);
}
input:checked + .track::after {
  translate: 16px 0;
  background: var(--on-accent);
}
input:checked ~ .text {
  color: var(--ink);
}
input:focus-visible + .track {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}
</style>
