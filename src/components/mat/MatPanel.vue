<script setup lang="ts">
import { ref } from 'vue'
import { useTranslation } from '@/i18n/useTranslation'
import { useDecksStore } from '@/stores/decks'
import CardCanvas from './CardCanvas.vue'
import CardNavigator from './CardNavigator.vue'

/** The mat: the selected card, large, with the arrows between cards and its PNG download. */
defineSlots<{
  /** Shown under the card, past a divider: the print sheet, when the mat has room for it. */
  default?: () => unknown
}>()

const { t } = useTranslation()
const store = useDecksStore()
/** Whether the big preview's text overflows, which shows a warning under it. */
const overflow = ref(false)
</script>

<template>
  <section class="mat" :aria-label="t('mat.label')">
    <div class="stage">
      <CardCanvas
        class="big"
        :deck="store.deck"
        :matchup="store.matchup"
        :label="t('mat.preview')"
        @overflow="overflow = $event"
      />
    </div>

    <CardNavigator />
    <p v-if="overflow" class="warn">{{ t('mat.overflow') }}</p>

    <div v-if="$slots.default" class="extra">
      <slot />
    </div>
  </section>
</template>

<style scoped>
.mat {
  background: var(--mat);
  padding: 24px clamp(16px, 3vw, 32px) 32px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}
/* In two columns the mat scrolls on its own, beside the editor. */
@media (min-width: 900px) {
  .mat {
    overflow-y: auto;
    scrollbar-width: thin;
    border-right: 1px solid var(--line);
  }
}
@media (max-width: 600px) {
  .mat {
    padding-top: 20px;
    padding-bottom: 24px;
    gap: 14px;
  }
}

.stage {
  display: grid;
  place-items: center;
  padding: 6px 0;
}
/* `.stage` raises specificity above CardCanvas's own width: 100%. */
.stage .big {
  width: min(100%, 320px);
  filter: drop-shadow(0 14px 22px var(--card-shadow));
}
@media (max-width: 600px) {
  .stage .big {
    width: min(72%, 290px);
  }
}
@media (prefers-reduced-motion: no-preference) {
  .big {
    transition: transform 0.25s;
  }
  .big:hover {
    transform: translateY(-3px) rotate(-0.6deg);
  }
}

.warn {
  margin: 0;
  color: var(--warn);
  font-size: 14px;
  text-align: center;
}

.extra {
  border-top: 1px solid var(--line-strong);
  padding-top: 16px;
}
</style>
