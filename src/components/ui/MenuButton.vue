<script setup lang="ts">
import { onBeforeUnmount, ref, useId } from 'vue'
import Icon from './Icon.vue'

/**
 * A "⋯" button that opens a short menu of actions under it. Built on the popover attribute,
 * which closes it with Esc or a click elsewhere; a click on any entry closes it too. Entries
 * are buttons with the `menu-item` class (see base.css). Opened from the keyboard, the menu
 * takes the focus, and the arrow keys move through it.
 */
defineProps<{
  /** The button's accessible name, e.g. "More deck actions". */
  label: string
}>()

defineSlots<{
  /** The entries: `<button type="button" class="menu-item">`. */
  default: () => unknown
}>()

const id = useId()
const triggerId = useId()
const trigger = ref<HTMLButtonElement | null>(null)
const menu = ref<HTMLElement | null>(null)
const isOpen = ref(false)
/** Whether the menu is being opened with Enter or Space, which moves the focus into it. */
let fromKeyboard = false

/** The menu's entries, in order. */
const items = (): HTMLElement[] =>
  Array.from(menu.value?.querySelectorAll<HTMLElement>('.menu-item:not(:disabled)') ?? [])

/**
 * Puts the menu under the button, right edges aligned, in viewport pixels (it is position:
 * fixed). Runs on the button's click, before the popover opens, so it never shows elsewhere.
 */
function onTriggerClick(event: MouseEvent): void {
  // A click made with Enter or Space has no mouse presses: detail is 0.
  fromKeyboard = event.detail === 0
  const button = trigger.value?.getBoundingClientRect()
  if (!button || !menu.value) return
  menu.value.style.top = `${button.bottom + 6}px`
  menu.value.style.right = `${document.documentElement.clientWidth - button.right}px`
}

function hide(): void {
  if (isOpen.value) menu.value?.hidePopover()
}

function onToggle(event: Event): void {
  isOpen.value = (event as ToggleEvent).newState === 'open'
  if (isOpen.value) {
    if (fromKeyboard) items()[0]?.focus()
    // The menu stays where it opened, so it closes when the page moves under it.
    window.addEventListener('scroll', hide, { capture: true, once: true })
    window.addEventListener('resize', hide, { once: true })
  } else {
    window.removeEventListener('scroll', hide, { capture: true })
    window.removeEventListener('resize', hide)
  }
}

/** Arrow keys move to the next or previous entry, round the ends; Home and End jump. */
function onKeydown(event: KeyboardEvent): void {
  const list = items()
  if (!list.length) return
  const current = list.indexOf(document.activeElement as HTMLElement)
  const moves: Record<string, number> = {
    ArrowDown: (current + 1) % list.length,
    ArrowUp: current > 0 ? current - 1 : list.length - 1,
    Home: 0,
    End: list.length - 1,
  }
  const next = moves[event.key]
  if (next === undefined) return
  event.preventDefault()
  list[next]?.focus()
}

onBeforeUnmount(hide)
</script>

<template>
  <button
    :id="triggerId"
    ref="trigger"
    type="button"
    class="btn icon-only"
    :aria-label="label"
    :title="label"
    :aria-expanded="isOpen"
    :popovertarget="id"
    @click="onTriggerClick"
  >
    <Icon name="more_horiz" />
  </button>
  <!--
    A group named after the button ("More deck actions"), read out on the way into the menu. Its
    click handler closes the menu after any entry, which are buttons themselves: it delegates,
    and the keyboard reaches each entry with Tab or the arrows.
  -->
  <!-- eslint-disable-next-line vuejs-accessibility/no-static-element-interactions -->
  <div
    :id="id"
    ref="menu"
    popover
    role="group"
    :aria-labelledby="triggerId"
    class="menu"
    @toggle="onToggle"
    @click="hide"
    @keydown="onKeydown"
  >
    <slot />
  </div>
</template>

<style scoped>
.menu {
  position: fixed;
  inset: auto;
  margin: 0;
  min-width: 230px;
  padding: 6px;
  border: 1px solid var(--line-strong);
  border-radius: 12px;
  background: var(--control);
  color: var(--ink);
  box-shadow: var(--popup-shadow);
  transition:
    opacity 0.14s,
    translate 0.14s;
}
/* It opens with a short fade, from just under the button; it closes at once. */
@starting-style {
  .menu:popover-open {
    opacity: 0;
    translate: 0 -4px;
  }
}
</style>
