<script setup lang="ts">
import { computed, ref, useId } from 'vue'
import { useTranslation } from '@/i18n/useTranslation'
import Icon from '@/components/ui/Icon.vue'
import { announce } from '@/composables/useAnnouncer'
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
const heading = useId()
/** Whether the big preview's text overflows, which shows a warning under it. */
const overflow = ref(false)

/** The text alternative of the big card: which card it is. Its content is in the editor. */
const previewLabel = computed(() =>
  store.matchup
    ? t('mat.preview', { name: store.matchup.name || t('matchup.untitled') })
    : t('mat.previewEmpty'),
)

/** False until the card is first drawn: an overflow on the card shown at start-up is no news. */
let drawn = false

/**
 * The warning shows under the card, away from the notes being typed or the button pressed: it
 * is read out too when the text starts to overflow, after the message of the change, if any.
 */
function onOverflow(tooLong: boolean): void {
  if (tooLong && !overflow.value && drawn) announce(t('mat.overflow'))
  overflow.value = tooLong
  drawn = true
}
</script>

<template>
  <section class="mat" :aria-labelledby="heading">
    <h2 :id="heading" class="sr-only">{{ t('mat.label') }}</h2>
    <div class="stage">
      <CardCanvas
        class="big"
        :deck="store.deck"
        :matchup="store.matchup"
        :label="previewLabel"
        @overflow="onOverflow"
      />
    </div>

    <CardNavigator />
    <p v-if="overflow" class="warn">
      <Icon name="warning" />
      <span>{{ t('mat.overflow') }}</span>
    </p>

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
    scroll-padding: var(--scroll-clearance);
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

/* A warning icon besides the colour, so that it doesn't read as just more text. */
.warn {
  display: flex;
  justify-content: center;
  align-items: flex-start;
  gap: 6px;
  margin: 0;
  color: var(--warn);
  font-size: 14px;
  text-align: center;
}
.warn .icon {
  margin-top: 1px;
}

.extra {
  border-top: 1px solid var(--line-strong);
  padding-top: 16px;
}
</style>
