<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useTranslation } from '@/i18n/useTranslation'
import Icon from '@/components/ui/Icon.vue'
import { useCardLabels } from '@/composables/useCardLabels'
import { useExport } from '@/composables/useExport'
import { artVersion } from '@/render/art'
import { drawCard, drawIndexCard } from '@/render/card'
import { fontsVersion } from '@/render/fonts'
import { drawSheetPage } from '@/render/preview'
import { planSheet, printCards, printedFaces } from '@/render/sheet'
import { useDecksStore } from '@/stores/decks'

/**
 * A page of the PDF as the choices in Print options lay it out, small, with arrows between the
 * pages: the cards where they go, the backs of double-faced cards and the guides.
 */
const { t } = useTranslation()
const store = useDecksStore()
const labels = useCardLabels()
const { sheet } = useExport()
const canvas = ref<HTMLCanvasElement | null>(null)
/** Displayed width in CSS pixels. */
const width = ref(0)
/** The page on show, from 0. */
const page = ref(0)

/** Pixels per mm of the faces drawn for the preview: a card is about 60 px wide. */
const FACE_K = 4

/** Whether the PDF starts with the index card: only when there are matchups to list. */
const withIndex = computed(() => sheet.index && store.deck.matchups.length > 0)
const cards = computed(() => printCards(store.deck.matchups, withIndex.value))
const pages = computed(() => planSheet(cards.value, sheet))
const current = computed(() => pages.value[Math.min(page.value, pages.value.length - 1)])
const label = computed(() =>
  t(current.value?.back ? 'sheet.previewBack' : 'sheet.preview', {
    page: Math.min(page.value, pages.value.length - 1) + 1,
    pages: pages.value.length,
  }),
)

/**
 * The faces, drawn small, by face number: the index card first if it is printed, then every
 * matchup but the second halves of split cards, which their first halves' drawings show.
 */
let faces: (HTMLCanvasElement | undefined)[] = []
let frame = 0

function drawFaces(): void {
  const options = { labels: labels.value, square: true }
  const printed = printedFaces(cards.value)
  const drawn: (HTMLCanvasElement | undefined)[] = []
  const face = (paint: (c: HTMLCanvasElement) => void) => {
    if (!printed.has(drawn.length)) return drawn.push(undefined)
    const c = document.createElement('canvas')
    paint(c)
    drawn.push(c)
  }
  if (withIndex.value) face((c) => drawIndexCard(c, store.deck, FACE_K, options))
  for (const m of store.deck.matchups) face((c) => drawCard(c, store.deck, m, FACE_K, options))
  faces = drawn
}

/** Whether the faces must be drawn again before the next page is. */
let facesStale = true

/** Many changes can land in one frame (typing, a choice); draw once, the faces only if needed. */
function schedule(faceChange: boolean): void {
  facesStale ||= faceChange
  frame ||= requestAnimationFrame(() => {
    frame = 0
    if (facesStale) drawFaces()
    facesStale = false
    const el = canvas.value
    if (el && current.value && width.value) drawSheetPage(el, current.value, faces, width.value)
  })
}

// The faces change with the deck, the language and what has loaded since; the page with the
// choices too.
watch([() => store.deck, withIndex, labels, fontsVersion, artVersion], () => schedule(true), {
  deep: true,
})
watch([current, width], () => schedule(false))
// Another layout may have fewer pages: stay on the last one.
watch(
  () => pages.value.length,
  (n) => {
    if (page.value >= n) page.value = Math.max(0, n - 1)
  },
)

function step(direction: 1 | -1): void {
  const next = page.value + direction
  if (next >= 0 && next < pages.value.length) page.value = next
}

let observer: ResizeObserver | undefined

onMounted(() => {
  const el = canvas.value
  if (!el) return
  observer = new ResizeObserver(([entry]) => {
    width.value = entry?.contentRect.width ?? el.clientWidth
  })
  observer.observe(el)
  schedule(true)
})

onBeforeUnmount(() => {
  observer?.disconnect()
  cancelAnimationFrame(frame)
})
</script>

<template>
  <div class="preview">
    <canvas
      ref="canvas"
      role="img"
      :aria-label="label"
      :style="{ aspectRatio: current ? `${current.w} / ${current.h}` : undefined }"
    />
    <!-- aria-disabled at either end, so the buttons keep the focus of whoever pressed them. -->
    <div class="pages">
      <button
        type="button"
        class="btn icon-only"
        :aria-disabled="page === 0"
        :aria-label="t('sheet.previousPage')"
        @click="step(-1)"
      >
        <Icon name="chevron_left" />
      </button>
      <span class="position">
        <span aria-hidden="true">{{
          t('sheet.page', { page: page + 1, pages: pages.length })
        }}</span>
        <span class="sr-only">
          {{ t('sheet.pageLong', { page: page + 1, pages: pages.length }) }}
        </span>
      </span>
      <button
        type="button"
        class="btn icon-only"
        :aria-disabled="page >= pages.length - 1"
        :aria-label="t('sheet.nextPage')"
        @click="step(1)"
      >
        <Icon name="chevron_right" />
      </button>
    </div>
  </div>
</template>

<style scoped>
.preview {
  display: grid;
  justify-items: center;
  gap: 10px;
}
canvas {
  display: block;
  width: 100%;
  height: auto;
  border: 1px solid var(--line-strong);
  border-radius: 4px;
}
.pages {
  display: flex;
  align-items: center;
  gap: 10px;
}
.position {
  position: relative;
  min-width: 4em;
  text-align: center;
  font-variant-numeric: tabular-nums;
}
</style>
