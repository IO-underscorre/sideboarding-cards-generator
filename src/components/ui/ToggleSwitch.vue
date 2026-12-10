<script setup lang="ts">
import { computed, useId } from 'vue'

/**
 * An on/off switch: a native checkbox with the switch role, so Space flips it and it is read
 * out as on or off. It comes in two shapes:
 * - next to a field's label, putting that field on the card or leaving it off: its visible text
 *   is short ("On the card"), and `labelledby` points at the name of the field, read out first
 *   ("Subtitle, On the card");
 * - on its own, as a setting (with `hint`): a row with its name and what it does on the left,
 *   and the switch at the right, the whole row a target.
 */
const props = defineProps<{
  /** The visible text: after the switch, or the setting's name in a row. */
  label: string
  /** Id of the element that names what the switch controls. */
  labelledby?: string
  /** What the setting does, under its name: makes the switch a row of its own. */
  hint?: string
  /** Id of a hint that says what turning it on does, read out after the name. */
  describedby?: string
}>()

/** Whether the switch is on. */
const on = defineModel<boolean>({ required: true })
const text = useId()
const hintId = useId()

/** The row's name is its label only: the hint, inside the <label> too, describes it. */
const labelledBy = computed(() =>
  props.labelledby ? `${props.labelledby} ${text}` : props.hint ? text : undefined,
)
const describedBy = computed(
  () => [props.hint ? hintId : '', props.describedby ?? ''].filter(Boolean).join(' ') || undefined,
)
</script>

<template>
  <label class="switch" :class="{ setting: hint }">
    <span v-if="hint" class="row-text">
      <span :id="text" class="name">{{ label }}</span>
      <span :id="hintId" class="hint">{{ hint }}</span>
    </span>
    <input
      v-model="on"
      type="checkbox"
      role="switch"
      class="sr-only"
      :aria-labelledby="labelledBy"
      :aria-describedby="describedBy"
    />
    <span class="track" aria-hidden="true" />
    <span v-if="!hint" :id="text" class="text">{{ label }}</span>
  </label>
</template>

<style scoped>
/*
  The whole label flips the switch. Its padding makes it 32px tall, an easy target, and the
  negative margin keeps the layout as if it were only as tall as the track.
*/
.switch {
  position: relative;
  display: inline-flex;
  flex: none;
  align-items: center;
  gap: 8px;
  padding-block: 6px;
  margin-block: -6px;
  font-size: 14px;
  font-weight: 600;
  color: var(--mute);
  cursor: pointer;
  user-select: none;
}
/*
  "On the card" stays on one line, and the switch never shrinks (flex: none above): the label of
  the field beside it wraps instead.
*/
.text {
  white-space: nowrap;
}

/*
  A setting on its own: name and hint on the left, as a field's label and hint, and the switch at
  the right, in line with the name. The row is as tall as its text, which is target enough.
*/
.switch.setting {
  display: flex;
  width: 100%;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  padding-block: 0;
  margin-block: 0;
  font-size: 16px;
  font-weight: 400;
  color: var(--ink);
}
.row-text {
  display: grid;
  gap: 6px;
}
/* As a field's label (`.field-label`). */
.setting .name {
  font-size: 16px;
  font-weight: 600;
  color: var(--mute);
}
.setting .track {
  margin-top: 1px;
}

/* Off: an outlined track with a muted knob on the left. On: gold, the knob on the right. */
.track {
  position: relative;
  flex: none;
  width: 36px;
  height: 20px;
  border: 1px solid var(--line-field);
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

/* High contrast would blank the knob, which is only a background: system colours keep it. */
@media (forced-colors: active) {
  .track {
    forced-color-adjust: none;
    background: Canvas;
    border-color: CanvasText;
  }
  .track::after {
    background: CanvasText;
  }
  input:checked + .track {
    background: Highlight;
    border-color: Highlight;
  }
  input:checked + .track::after {
    background: HighlightText;
  }
  input:focus-visible + .track {
    outline-color: Highlight;
  }
}
</style>
