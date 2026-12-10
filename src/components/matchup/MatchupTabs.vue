<script setup lang="ts">
import { ref } from 'vue'
import { useTranslation } from '@/i18n/useTranslation'
import { useDecksStore } from '@/stores/decks'
import Icon from '@/components/ui/Icon.vue'
import ColorDots from './ColorDots.vue'

const emit = defineEmits<{
  /** The add button was pressed: the parent adds a matchup and focuses its name. */
  add: []
}>()

const { t } = useTranslation()
const store = useDecksStore()
const root = ref<HTMLElement | null>(null)

defineExpose({
  /** Puts the focus on the tab of the matchup on show, e.g. after the one in use was deleted. */
  focusSelected: () => root.value?.querySelector<HTMLElement>('[aria-current="true"]')?.focus(),
})
</script>

<template>
  <div ref="root" class="pills">
    <!--
      One wrapper per printed card: the two tabs of a two-faced card are joined, and named as a
      group; a single card's wrapper adds nothing, neither box nor role.
    -->
    <span
      v-for="span in store.cards"
      :key="store.deck.matchups[span.start]?.id"
      :class="span.size === 2 ? 'pair' : 'single'"
      :role="span.size === 2 ? 'group' : undefined"
      :aria-label="
        span.size === 2
          ? t(span.layout === 'split' ? 'matchup.pair.groupSplit' : 'matchup.pair.group', {
              number: store.numbers[span.start]?.position ?? 0,
            })
          : undefined
      "
    >
      <button
        v-for="m in store.deck.matchups.slice(span.start, span.start + span.size)"
        :key="m.id"
        type="button"
        class="pill"
        :aria-current="m.id === store.matchup?.id"
        @click="store.selectMatchup(m.id)"
      >
        <ColorDots :colors="m.colors" />
        <span>{{ m.name || t('matchup.untitled') }}</span>
      </button>
    </span>
    <button type="button" class="pill add" :aria-label="t('matchup.addLabel')" @click="emit('add')">
      <Icon name="add" />{{ t('matchup.add') }}
    </button>
  </div>
</template>

<style scoped>
.pills {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 20px;
}

.pill {
  min-height: var(--tap);
  padding: 0 16px;
  border-radius: 999px;
  border: 1px solid var(--line-strong);
  background: var(--control);
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  transition:
    background-color 0.15s,
    border-color 0.15s,
    box-shadow 0.15s;
}
.pill:hover {
  background: var(--control-hover);
  border-color: var(--line-hover);
}
.pill:active {
  translate: 0 1px;
}
.pill[aria-current='true'] {
  background: var(--accent-soft);
  border-color: var(--accent);
  box-shadow: inset 0 0 0 1px var(--accent);
}
.single {
  display: contents;
}
/* The two faces of a card as one tab cut in two: the halves share their middle border. */
.pair {
  display: inline-flex;
  max-width: 100%;
}
/* Long names wrap inside the halves rather than push the pair past a narrow screen. */
.pair .pill {
  min-width: 0;
  white-space: normal;
}
.pair .pill:first-child {
  border-radius: 999px 0 0 999px;
}
.pair .pill:last-child {
  margin-left: -1px;
  border-radius: 0 999px 999px 0;
}
/* The selected half's border, all of it, over its neighbour's. */
.pair .pill[aria-current='true'],
.pair .pill:focus-visible {
  position: relative;
}
.pill.add {
  gap: 4px;
  padding-left: 12px;
  border-style: dashed;
  color: var(--accent);
  background: transparent;
}
.pill.add:hover {
  background: var(--accent-soft);
  border-color: var(--accent);
}

/* High contrast: the gold of the matchup on show would be replaced; the system's selection isn't. */
@media (forced-colors: active) {
  .pill[aria-current='true'] {
    forced-color-adjust: none;
    background: Highlight;
    color: HighlightText;
    border-color: Highlight;
  }
}
</style>
