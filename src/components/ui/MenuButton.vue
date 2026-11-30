<script setup lang="ts">
import { onBeforeUnmount, ref, useId } from 'vue'
import Icon from './Icon.vue'

/**
 * A "⋯" button that opens a short menu of actions under it. Built on the popover attribute,
 * which closes it with Esc or a click elsewhere; a click on any entry closes it too. Entries
 * are buttons with the `menu-item` class (see base.css).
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
const trigger = ref<HTMLButtonElement | null>(null)
const menu = ref<HTMLElement | null>(null)
const isOpen = ref(false)

/** Under the button, right edges aligned, in viewport pixels (the menu is position: fixed). */
function place(): void {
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
    place()
    // The menu stays where it opened, so it closes when the page moves under it.
    window.addEventListener('scroll', hide, { capture: true, once: true })
    window.addEventListener('resize', hide, { once: true })
  } else {
    window.removeEventListener('scroll', hide, { capture: true })
    window.removeEventListener('resize', hide)
  }
}

onBeforeUnmount(hide)
</script>

<template>
  <button
    ref="trigger"
    type="button"
    class="btn icon-only"
    :aria-label="label"
    :title="label"
    :aria-expanded="isOpen"
    :popovertarget="id"
  >
    <Icon name="more_horiz" />
  </button>
  <div :id="id" ref="menu" popover class="menu" @toggle="onToggle" @click="hide">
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
  box-shadow: 0 14px 36px light-dark(rgb(74 52 18 / 0.2), rgb(0 0 0 / 0.5));
}
</style>
