<script setup lang="ts">
import { computed } from 'vue'
import { useTranslation } from '@/i18n/useTranslation'
import { useCardStep } from '@/composables/useCardStep'
import { sideOfNumber } from '@/domain/pairs'
import { useExport } from '@/composables/useExport'
import { useDecksStore } from '@/stores/decks'
import Icon from '@/components/ui/Icon.vue'

const { t } = useTranslation()
const store = useDecksStore()
const { step, flip } = useCardStep()
const { downloadPng } = useExport()

const count = computed(() => store.deck.matchups.length)
/** The number of the card on show, and how many cards the deck prints. */
const number = computed(() => store.numbers[store.matchupPosition])
const current = computed(() => number.value?.position ?? 0)
const total = computed(() => number.value?.total ?? 0)
/** The position as screen readers hear it: with the face's side on a two-faced card. */
const positionLong = computed(() => {
  const side = sideOfNumber(number.value)
  const params = { current: current.value, total: total.value }
  return side
    ? t('mat.positionFace', { ...params, side: t(`mat.sides.${side}`) })
    : t('mat.positionLong', params)
})

function onDownload(): void {
  if (store.matchup) void downloadPng(store.deck, store.matchup)
}
</script>

<template>
  <!--
    The buttons are aria-disabled rather than disabled when there is nothing to step to or
    download: they stay reachable, so the mat, which scrolls on its own, can always be reached
    with the keyboard.
  -->
  <!--
    The arrows and Download PNG, on one line when they fit, and the same on every card. Flip the
    card shows up on a line of its own under them, only on a double-faced card: what is above it
    never moves.
  -->
  <div class="nav">
    <div class="main">
      <div class="arrows">
        <button
          type="button"
          class="btn icon-only"
          :aria-disabled="count < 2"
          :aria-label="t('mat.previous')"
          aria-keyshortcuts="ArrowLeft"
          @click="step(-1)"
        >
          <Icon name="chevron_left" />
        </button>
        <span class="position">
          <span aria-hidden="true">{{ t('mat.position', { current, total }) }}</span>
          <span class="sr-only">{{ positionLong }}</span>
        </span>
        <button
          type="button"
          class="btn icon-only"
          :aria-disabled="count < 2"
          :aria-label="t('mat.next')"
          aria-keyshortcuts="ArrowRight"
          @click="step(1)"
        >
          <Icon name="chevron_right" />
        </button>
      </div>
      <button type="button" class="btn" :aria-disabled="!count" @click="onDownload">
        {{ t('mat.downloadPng') }}
      </button>
    </div>
    <!-- Only on a double-faced card: shows its other face, as turning the printed card over. -->
    <button v-if="store.card?.layout === 'dfc'" type="button" class="btn" @click="flip">
      {{ t('mat.flip') }}
    </button>
  </div>
</template>

<style scoped>
.nav {
  display: grid;
  justify-items: center;
  gap: 10px;
}
.main,
.arrows {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 10px;
}

.position {
  position: relative;
  min-width: 4.5em;
  text-align: center;
  font-variant-numeric: tabular-nums;
}
</style>
