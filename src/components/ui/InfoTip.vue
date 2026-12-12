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
const body = ref<HTMLElement | null>(null)
const isOpen = ref(false)

/** Room kept between the panel and the edges of the window, in px. */
const GAP = 8
/** Room between the "i" and the panel, in px: the arrow's 7px, and 3px between it and the "i". */
const OFFSET = 10
/** The panel's border, top and bottom together, in px. */
const BORDERS = 2
/**
 * The nearest the arrow's middle comes to the panel's left or right edge, in px: the arrow's
 * half width (7px) past the rounded corner's straight end, nearly (--radius, 10px).
 */
const ARROW_MIN = 16

/**
 * Puts the panel under the "i", its left edge in line with the button's, or above it when there
 * is no room below; always whole inside the window (it is position: fixed). When it fits on
 * neither side, it goes on the side with more room, as tall as that room, and its text scrolls.
 * The arrow goes on the side of the "i", pointing at its middle. Runs on the button's click,
 * before the panel opens, with the width it will have, and again once it is open and its height
 * is known.
 */
function place(): void {
  const b = button.value?.getBoundingClientRect()
  const el = panel.value
  const text = body.value
  if (!b || !el || !text) return
  const width = document.documentElement.clientWidth
  const height = window.innerHeight
  const w = Math.min(el.offsetWidth || 352, width - 2 * GAP)
  // On whole pixels, like the icon the browser draws (see the arrow below).
  const left = Math.round(Math.max(GAP, Math.min(b.left, width - w - GAP)))
  text.style.maxHeight = ''
  const h = el.offsetHeight
  // The room under and over the "i", OFFSET from it and GAP from the window's edge.
  const below = height - GAP - (b.bottom + OFFSET)
  const above = b.top - OFFSET - GAP
  let top = b.bottom + OFFSET
  let side: 'below' | 'above' = 'below'
  if (h > below) {
    if (h <= above) {
      top = b.top - OFFSET - h
      side = 'above'
    } else if (above > below) {
      text.style.maxHeight = `${above - BORDERS}px`
      top = GAP
      side = 'above'
    } else text.style.maxHeight = `${below - BORDERS}px`
  }
  el.style.left = `${left}px`
  el.style.top = `${top}px`
  el.dataset.side = side
  // The arrow's middle under the middle of the "i" (16px in, when the panel starts with the
  // button), clear of the rounded corners. The button can start between two pixels, but the
  // browser draws the icon, and the arrow, from the nearest whole one: the middle is taken from
  // where the icon is drawn, a whole pixel too (the icon is 22px), or the arrow could be up to
  // half a pixel off it.
  const icon = button.value?.querySelector('svg')?.getBoundingClientRect() ?? b
  const middle = Math.round(icon.left + icon.width / 2) - left
  el.style.setProperty('--arrow-x', `${Math.max(ARROW_MIN, Math.min(middle, w - ARROW_MIN))}px`)
  // A text taller than the room it has scrolls: it then takes the focus in turn, so that it can
  // be scrolled with the keyboard too.
  text.tabIndex = text.scrollHeight > text.clientHeight ? 0 : -1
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
    <div ref="body" class="info-body">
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
  color: var(--mute);
}
/*
  22px, not 1.25em of 18px (22.5px): a whole number of pixels, with its middle on a whole pixel,
  like the panel's arrow, so that the two line up exactly (see place()).
*/
.btn.info .icon {
  width: 22px;
  height: 22px;
}
/* Open, it turns gold, like the arrow of its panel, on a tint. */
.btn.info[aria-expanded='true'],
.btn.quiet.info[aria-expanded='true']:hover {
  color: var(--accent);
  background: var(--accent-soft);
  border-color: transparent;
  box-shadow: none;
}

/*
  Floating over the form like the ⋯ menu, with a gold arrow that points at the "i", the colour
  of the "i" when open: the arrow ties the panel to its button. The panel is never wider than the
  window, and never taller than most of it: past that its text scrolls, inside the border, so
  that the arrow, outside it, isn't cut off.
*/
.info-tip {
  position: fixed;
  inset: auto;
  margin: 0;
  overflow: visible;
  width: max-content;
  max-width: min(22rem, calc(100vw - 16px));
  padding: 0;
  border: 1px solid var(--line-strong);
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
/* A triangle 14px wide and 7px tall on the border, under the "i" or over it. */
.info-tip::before {
  content: '';
  position: absolute;
  left: calc(var(--arrow-x, 16px) - 1px - 7px);
  bottom: 100%;
  width: 14px;
  height: 7px;
  background: var(--accent);
  clip-path: polygon(50% 0, 100% 100%, 0 100%);
}
.info-tip[data-side='above']::before {
  top: 100%;
  bottom: auto;
  clip-path: polygon(0 0, 100% 0, 50% 100%);
}
/*
  The arrow lights the border around it: gold and 2px thick where the arrow is, fading into the
  plain border in every direction, round the corner too. A ring over the border, as round as
  it: a gradient masked to the ring's 2px.
*/
.info-tip::after {
  content: '';
  position: absolute;
  inset: -1px;
  border: 2px solid transparent;
  border-radius: var(--radius);
  background: radial-gradient(
      circle at var(--arrow-x, 16px) var(--arrow-y, 0),
      var(--accent) 1.25rem,
      transparent 7rem
    )
    border-box;
  mask-image: linear-gradient(#000 0 0), linear-gradient(#000 0 0);
  mask-clip: padding-box, border-box;
  mask-composite: exclude;
  pointer-events: none;
}
.info-tip[data-side='above'] {
  --arrow-y: 100%;
}
.info-body {
  max-height: min(28rem, calc(100dvh - 18px));
  overflow-y: auto;
  padding: 10px 12px;
  border-radius: inherit;
}
/* It opens with a short fade, from just under the "i"; it closes at once. */
@starting-style {
  .info-tip:popover-open {
    opacity: 0;
    translate: 0 -4px;
  }
  .info-tip[data-side='above']:popover-open {
    translate: 0 4px;
  }
}
.info-body :deep(p) {
  margin: 0;
}
.info-body :deep(p + p) {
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

/*
  High contrast: the open state takes the system's selection, and so does the arrow; the panel
  keeps its border.
*/
@media (forced-colors: active) {
  .btn.info[aria-expanded='true'] {
    forced-color-adjust: none;
    background: Highlight;
    color: HighlightText;
  }
  .info-tip {
    border-color: CanvasText;
  }
  .info-tip::before {
    forced-color-adjust: none;
    background: Highlight;
  }
  .info-tip::after {
    display: none;
  }
}
</style>
