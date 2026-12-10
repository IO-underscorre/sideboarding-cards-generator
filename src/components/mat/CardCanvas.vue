<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useCardLabels } from '@/composables/useCardLabels'
import type { Deck, Matchup } from '@/domain/types'
import { artVersion } from '@/render/art'
import { cardFaces, drawCard, drawIndexCard } from '@/render/card'
import { fontsVersion } from '@/render/fonts'
import { CARD_H, CARD_W } from '@/render/geometry'

const props = defineProps<{
  deck: Deck
  /** The card to draw; null draws the placeholder for a deck with no matchups. */
  matchup: Matchup | null
  /** Draws the deck's index card instead, which lists every matchup; `matchup` is then unused. */
  index?: boolean
  /** Accessible name; without it the canvas is decorative (e.g. inside a labelled button). */
  label?: string
  /** Shows a split card turned, wider than tall, so it reads the right way up. */
  turned?: boolean
}>()

const emit = defineEmits<{
  /** After every draw: true when the text didn't fit even at the smallest size. */
  overflow: [value: boolean]
}>()

const labels = useCardLabels()
const canvas = ref<HTMLCanvasElement | null>(null)
/** Displayed width in CSS pixels; the card is drawn at that size × devicePixelRatio. */
const width = ref(0)
let frame = 0

/** The matchups the card shows: both halves of a split card, else the matchup alone. */
const faces = computed(() => (props.index ? [] : cardFaces(props.deck, props.matchup)))
/** Whether the card is drawn wider than tall: a split card, turned. */
const wide = computed(() => props.turned === true && faces.value.length === 2)

function draw(): void {
  frame = 0
  const el = canvas.value
  if (!el || !width.value) return
  const dpr = Math.min(window.devicePixelRatio || 1, 3)
  const k = (width.value * dpr) / (wide.value ? CARD_H : CARD_W)
  const options = { labels: labels.value, turned: props.turned }
  const result = props.index
    ? drawIndexCard(el, props.deck, k, options)
    : drawCard(el, props.deck, props.matchup, k, options)
  emit('overflow', result.overflow)
}

/** Many changes can land in one frame (typing, undo); draw once. */
function schedule(): void {
  frame ||= requestAnimationFrame(draw)
}

// Only what the card shows: the deck's name, border and list, this card's matchups (both
// halves of a split card), and the order of the matchups and their pairs, which give its number.
// The index card shows every matchup.
watch(
  [
    () => props.deck.name,
    () => props.deck.border,
    () => props.deck.list,
    () => props.matchup,
    faces,
    () => (props.index ? props.deck.matchups : props.deck.matchups.map((m) => `${m.id}:${m.pair}`)),
    labels,
    width,
    fontsVersion,
    artVersion,
  ],
  schedule,
  { deep: true },
)

let observer: ResizeObserver | undefined

onMounted(() => {
  const el = canvas.value
  if (!el) return
  observer = new ResizeObserver(([entry]) => {
    width.value = entry?.contentRect.width ?? el.clientWidth
  })
  observer.observe(el)
})

onBeforeUnmount(() => {
  observer?.disconnect()
  cancelAnimationFrame(frame)
})
</script>

<template>
  <canvas
    ref="canvas"
    class="card-canvas"
    :class="{ wide }"
    :role="label ? 'img' : undefined"
    :aria-label="label"
    :aria-hidden="label ? undefined : 'true'"
  />
</template>

<style scoped>
.card-canvas {
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: 63 / 88;
}
.card-canvas.wide {
  aspect-ratio: 88 / 63;
}
</style>
