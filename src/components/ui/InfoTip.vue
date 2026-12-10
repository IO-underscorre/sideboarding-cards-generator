<script setup lang="ts">
import { onBeforeUnmount, ref, useId } from 'vue'
import { useTranslation } from '@/i18n/useTranslation'
import Icon from './Icon.vue'

/**
 * The "i" right after a field's label, and the explanation it shows: a small panel floating
 * under the "i", over the form, so that opening it moves nothing on the page. With `choices` it
 * lists what every choice of a select does, the chosen one marked; otherwise it shows its slot.
 *
 * Built on the popover attribute, like the ⋯ menu: Esc or a click elsewhere closes it (Esc
 * only closes the explanation, not the dialog around it), and the panel follows the "i" in the
 * reading and Tab order. The field's hint, under the control, stays where it is: the
 * explanation only adds to it.
 */
defineProps<{
  /** The button's name: what it explains, e.g. "What the choices of “Cutting guides” do". */
  label: string
  /** The choices of a select, in its order: their name, what they do, and whether chosen. */
  choices?: readonly { name: string; text: string; current?: boolean }[]
}>()

defineSlots<{
  /** Free text, when the explanation isn't a list of choices. */
  default?: () => unknown
}>()

const { t } = useTranslation()
const id = useId()
const button = ref<HTMLButtonElement | null>(null)
const panel = ref<HTMLElement | null>(null)
const isOpen = ref(false)

/** Room kept between the panel and the edges of the window, and the "i", in px. */
const GAP = 8

/**
 * Puts the panel under the "i", its left edge in line with the button's, or above it when there
 * is no room below; always whole inside the window (it is position: fixed). When it fits on
 * neither side, it goes on the side with more room, as tall as that room, and scrolls. Runs on
 * the button's click, before the panel opens, with the width it will have, and again once it is
 * open and its height is known.
 */
function place(): void {
  const b = button.value?.getBoundingClientRect()
  const el = panel.value
  if (!b || !el) return
  const width = document.documentElement.clientWidth
  const height = window.innerHeight
  const w = Math.min(el.offsetWidth || 352, width - 2 * GAP)
  const left = Math.max(GAP, Math.min(b.left, width - w - GAP))
  el.style.maxHeight = ''
  const h = el.offsetHeight
  // The room under and over the "i", 4px from it and GAP from the window's edge.
  const below = height - GAP - (b.bottom + 4)
  const above = b.top - 4 - GAP
  let top = b.bottom + 4
  if (h > below) {
    if (h <= above) top = b.top - 4 - h
    else if (above > below) {
      el.style.maxHeight = `${above}px`
      top = GAP
    } else el.style.maxHeight = `${below}px`
  }
  el.style.left = `${left}px`
  el.style.top = `${top}px`
  // A panel taller than the room it has scrolls: it then takes the focus in turn, so that it
  // can be scrolled with the keyboard too.
  el.tabIndex = el.scrollHeight > el.clientHeight ? 0 : -1
}

function hide(): void {
  if (isOpen.value) panel.value?.hidePopover()
}

/** The panel stays where it opened: it closes when the page moves under it, not when it scrolls. */
function onScroll(event: Event): void {
  if (!panel.value?.contains(event.target as Node)) hide()
}

function onToggle(event: Event): void {
  isOpen.value = (event as ToggleEvent).newState === 'open'
  if (isOpen.value) {
    place()
    window.addEventListener('scroll', onScroll, { capture: true })
    window.addEventListener('resize', hide, { once: true })
  } else {
    window.removeEventListener('scroll', onScroll, { capture: true })
    window.removeEventListener('resize', hide)
  }
}

onBeforeUnmount(() => {
  hide()
  window.removeEventListener('scroll', onScroll, { capture: true })
})
</script>

<template>
  <button
    ref="button"
    type="button"
    class="btn quiet icon-only info"
    :aria-label="label"
    :aria-expanded="isOpen"
    :aria-controls="id"
    :popovertarget="id"
    @click="place"
  >
    <Icon name="info" />
  </button>
  <div :id="id" ref="panel" popover class="info-tip" @toggle="onToggle">
    <dl v-if="choices">
      <div v-for="choice in choices" :key="choice.name">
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
/*
  A 32px target, round: smaller than --tap so that it sits beside the label as a small sign, not
  as one more control in the form; still over the 24px of WCAG 2.5.8 (an exception to 2.5.5, in
  the register in ACCESSIBILITY.md). The negative margins keep the label's row as tall as its
  text (24px), so that a field with an "i" lines up with one without: the button spills 4px over
  the room above and below the row, and stays on top there.
*/
.btn.info {
  position: relative;
  z-index: 1;
  flex: none;
  width: 32px;
  height: 32px;
  min-height: 32px;
  margin-block: -4px;
  border-radius: 50%;
  font-size: 18px;
  color: var(--mute);
}
/* Open, it takes the gold of the panel's edge, and a tint. */
.btn.info[aria-expanded='true'],
.btn.quiet.info[aria-expanded='true']:hover {
  color: var(--accent);
  background: var(--accent-soft);
  border-color: transparent;
  box-shadow: none;
}

/*
  Floating over the form like the ⋯ menu, with a gold edge on the left, the colour of the open
  "i". Never wider than the window, never taller than most of it: past that it scrolls.
*/
.info-tip {
  position: fixed;
  inset: auto;
  margin: 0;
  width: max-content;
  max-width: min(22rem, calc(100vw - 16px));
  max-height: min(28rem, calc(100dvh - 16px));
  overflow-y: auto;
  padding: 10px 12px;
  border: 1px solid var(--line-strong);
  border-left: 3px solid var(--accent);
  border-radius: var(--radius);
  background: var(--control);
  color: var(--ink);
  box-shadow: var(--popup-shadow);
  font-size: 14px;
  line-height: 1.45;
  transition:
    opacity 0.14s,
    translate 0.14s;
}
/* It opens with a short fade, from just under the "i"; it closes at once. */
@starting-style {
  .info-tip:popover-open {
    opacity: 0;
    translate: 0 -4px;
  }
}
.info-tip :deep(p) {
  margin: 0;
}
.info-tip :deep(p + p) {
  margin-top: 8px;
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

/* High contrast: the open state takes the system's selection; the panel keeps its border. */
@media (forced-colors: active) {
  .btn.info[aria-expanded='true'] {
    forced-color-adjust: none;
    background: Highlight;
    color: HighlightText;
  }
  .info-tip {
    border-color: CanvasText;
  }
}
</style>
