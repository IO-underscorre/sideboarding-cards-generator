<script setup lang="ts">
import { computed, ref } from 'vue'
import { useTranslation } from '@/i18n/useTranslation'
import InstallButton from '@/components/ui/InstallButton.vue'
import LocaleSwitcher from '@/components/ui/LocaleSwitcher.vue'
import ThemeSwitcher from '@/components/ui/ThemeSwitcher.vue'
import { useDecksStore } from '@/stores/decks'
import CardCanvas from './CardCanvas.vue'
import CardNavigator from './CardNavigator.vue'

defineSlots<{
  /** Shown under the card, past a divider: the print sheet, when the mat has room for it. */
  default?: () => unknown
}>()

const { t } = useTranslation()
const store = useDecksStore()
/** Whether the big preview's text overflows, which shows a warning under it. */
const overflow = ref(false)

const status = computed(() => {
  if (store.isSample) return t('mat.status.sample')
  return store.saveStatus === 'error' ? t('mat.status.error') : t('mat.status.saved')
})

function onDeckChange(event: Event): void {
  store.selectDeck((event.target as HTMLSelectElement).value)
}
</script>

<template>
  <section class="mat" :aria-label="t('mat.label')">
    <header class="head">
      <div>
        <h1>{{ t('app.title') }}</h1>
        <p class="tagline">{{ t('app.tagline') }}</p>
      </div>
      <div class="tools">
        <LocaleSwitcher />
        <ThemeSwitcher />
        <InstallButton />
      </div>
    </header>

    <div class="deck-row">
      <label class="sr-only" for="deck-select">{{ t('mat.deck') }}</label>
      <select id="deck-select" :value="store.deck.id" @change="onDeckChange">
        <option v-for="d in store.decks" :key="d.id" :value="d.id">
          {{ d.name || t('deck.untitled') }}
        </option>
      </select>
      <span class="status" role="status">{{ status }}</span>
    </div>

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
@media (min-width: 900px) {
  .mat {
    position: sticky;
    top: 0;
    height: 100vh;
    height: 100dvh;
    overflow-y: auto;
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

.head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
  flex-wrap: wrap;
}
.tools {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

h1 {
  font: 700 clamp(26px, 4vw, 38px) / 1.05 var(--font-title);
  margin: 0;
  text-wrap: balance;
}
.tagline {
  margin: 6px 0 0;
  color: var(--mute);
  font-size: 15px;
}

.deck-row {
  display: flex;
  gap: 10px;
  align-items: center;
  flex-wrap: wrap;
}
.deck-row select {
  flex: 1 1 180px;
  width: auto;
}
.status {
  font-size: 13px;
  color: var(--mute);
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
