<script setup lang="ts">
import { computed, ref } from 'vue'
import { useTranslation } from '@/i18n/useTranslation'
import { maxCopies, qtyOf, sameCard, totalQty } from '@/domain/cards'
import type { CardEntry, Matchup, Side } from '@/domain/types'
import { useDecksStore } from '@/stores/decks'
import Icon from '@/components/ui/Icon.vue'

const props = defineProps<{
  /** Which half of the plan this picker edits. */
  side: Side
  matchup: Matchup
  /** Cards that can be picked: the sideboard for "in", the main deck for "out". */
  pool: readonly CardEntry[]
  /** Id of the <datalist> with the card names to suggest when typing. */
  suggestions: string
}>()

interface Option {
  name: string
  /** Copies in the deck list; 0 for cards typed in by hand. */
  owned: number
}

const { t } = useTranslation()
const store = useDecksStore()
const draft = ref('')
const input = ref<HTMLInputElement | null>(null)

const chosen = computed(() => props.matchup[props.side])
const total = computed(() => totalQty(chosen.value))

/** Every card in the pool, plus cards in the plan that aren't in the list. */
const options = computed<Option[]>(() => {
  const list: Option[] = props.pool.map((c) => ({ name: c.name, owned: c.qty }))
  for (const entry of chosen.value) {
    if (!list.some((o) => sameCard(o.name, entry.name))) list.push({ name: entry.name, owned: 0 })
  }
  return list
})

const qty = (option: Option) => qtyOf(chosen.value, option.name)
/** Whether the plan already has as many copies as the deck list allows. */
const isFull = (option: Option) => qty(option) >= maxCopies(props.pool, option.name)

function change(option: Option, delta: number): void {
  store.changeCardQty(props.matchup.id, props.side, option.name, delta)
}

function submit(): void {
  if (store.addCard(props.matchup.id, props.side, draft.value)) draft.value = ''
  input.value?.focus()
}
</script>

<template>
  <section class="side" :class="side">
    <div class="side-head">
      <h3>{{ side === 'ins' ? t('matchup.ins') : t('matchup.outs') }}</h3>
      <span>{{ t('matchup.cardCount', total) }}</span>
    </div>

    <div v-if="options.length" class="chips">
      <div
        v-for="option in options"
        :key="option.name.toLowerCase()"
        class="chip"
        :class="{ on: qty(option) > 0 }"
      >
        <span class="name" @click="change(option, 1)">{{ option.name }}</span>
        <span v-if="option.owned" class="owned" @click="change(option, 1)"
          >/{{ option.owned }}</span
        >
        <button
          type="button"
          class="step"
          :aria-disabled="qty(option) === 0"
          :aria-label="t('matchup.oneLess', { card: option.name })"
          @click="change(option, -1)"
        >
          <Icon name="remove" />
        </button>
        <b>{{ qty(option) }}</b>
        <button
          type="button"
          class="step"
          :aria-disabled="isFull(option)"
          :aria-label="t('matchup.oneMore', { card: option.name })"
          @click="change(option, 1)"
        >
          <Icon name="add" />
        </button>
      </div>
    </div>
    <p v-else class="hint">
      {{ side === 'ins' ? t('matchup.insEmpty') : t('matchup.outsEmpty') }}
    </p>

    <form class="add-card" @submit.prevent="submit">
      <input
        ref="input"
        v-model="draft"
        type="text"
        autocomplete="off"
        autocapitalize="words"
        spellcheck="false"
        :list="suggestions"
        :placeholder="t('matchup.otherCard')"
        :aria-label="t('matchup.addCard')"
      />
      <button class="btn">{{ t('matchup.addButton') }}</button>
    </form>
  </section>
</template>

<style scoped>
.side {
  margin: 8px 0 18px;
}

.side-head {
  display: flex;
  align-items: baseline;
  gap: 10px;
  margin-bottom: 10px;
}
.side-head h3 {
  margin: 0;
  font-size: 18px;
}
.ins h3 {
  color: var(--in);
}
.outs h3 {
  color: var(--out);
}
.side-head span {
  color: var(--mute);
  font-size: 14px;
}

/* Columns rather than a wrapping cloud, so the steppers line up; one column on phones. */
.chips {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 270px), 1fr));
  gap: 6px;
}

.chip {
  display: flex;
  align-items: center;
  border: 1px solid var(--line-strong);
  border-radius: var(--radius);
  background: var(--control);
  padding: 0 2px 0 12px;
  font-size: 15px;
  line-height: 1.25;
  transition:
    border-color 0.15s,
    background-color 0.15s;
}
.chip:not(.on):hover {
  border-color: var(--line-hover);
}
/* The name adds a copy too: quick clicks on it add copies instead of selecting the text. */
.chip .name,
.chip .owned {
  cursor: pointer;
  user-select: none;
}
.chip .name {
  padding: 8px 4px 8px 0;
}
.chip .owned {
  color: var(--mute);
  font-size: 13px;
  margin-right: 2px;
}
/* The name and the copies owned stay together on the left; the stepper goes to the right. */
.chip .step:first-of-type {
  margin-left: auto;
}
.chip .step {
  width: 40px;
  height: 40px;
  border: 0;
  background: none;
  display: grid;
  place-items: center;
  cursor: pointer;
  border-radius: 8px;
  transition:
    background-color 0.15s,
    opacity 0.15s;
}
.chip .step:hover {
  background: color-mix(in srgb, var(--ink) 8%, transparent);
}
.chip .step:active {
  background: color-mix(in srgb, var(--ink) 14%, transparent);
}
.chip .step:focus-visible {
  outline-offset: -2px;
}
/*
  Nothing to take away, or no more copies in the list: faded, and pressing it does nothing. It
  is aria-disabled rather than disabled, so it keeps the focus of someone pressing it repeatedly.
*/
.chip .step[aria-disabled='true'] {
  opacity: 0.3;
  cursor: default;
  background: none;
}
.chip b {
  min-width: 1.1em;
  text-align: center;
  font-variant-numeric: tabular-nums;
}
.chip:not(.on) b {
  color: var(--mute);
}
.ins .chip.on {
  border-color: var(--in);
  background: color-mix(in srgb, var(--in) 13%, var(--control));
}
.outs .chip.on {
  border-color: var(--out);
  background: color-mix(in srgb, var(--out) 12%, var(--control));
}

.add-card {
  display: flex;
  gap: 8px;
  margin-top: 10px;
}
.add-card input {
  flex: 1;
}
</style>
