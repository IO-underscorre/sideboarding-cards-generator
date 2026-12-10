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
    Two rows that look the same from card to card: the arrows, then the actions in two slots,
    Download PNG and, only on a double-faced card, Flip the card. The second slot stays empty on
    a single card, so stepping between cards moves nothing, not even the print sheet below.
  -->
  <div class="nav">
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
    <div class="actions">
      <button type="button" class="btn" :aria-disabled="!count" @click="onDownload">
        {{ t('mat.downloadPng') }}
      </button>
      <!-- Only on a double-faced card: shows its other face, as turning the printed card over. -->
      <button v-if="store.card?.layout === 'dfc'" type="button" class="btn" @click="flip">
        {{ t('mat.flip') }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.nav {
  display: grid;
  justify-items: center;
  gap: 10px;
}
.arrows {
  display: flex;
  align-items: center;
  gap: 10px;
}
/* Two halves: Download PNG ends at the middle, Flip the card starts there. */
.actions {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  width: 100%;
}
.actions > :first-child {
  justify-self: end;
}
.actions > :nth-child(2) {
  justify-self: start;
}
/* A long label (as in Spanish) wraps inside its button rather than out of its half. */
.actions > .btn {
  max-width: 100%;
  padding-block: 6px;
  white-space: normal;
  text-align: center;
}

.position {
  position: relative;
  min-width: 4.5em;
  text-align: center;
  font-variant-numeric: tabular-nums;
}
</style>
