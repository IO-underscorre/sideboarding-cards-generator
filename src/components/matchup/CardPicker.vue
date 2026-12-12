<script setup lang="ts">
import { computed, ref, useId } from 'vue'
import { useTranslation } from '@/i18n/useTranslation'
import { announce } from '@/composables/useAnnouncer'
import { useBalanceText } from '@/composables/useBalanceText'
import { maxCopies, parseCardInput, qtyOf, sameCard, totalQty } from '@/domain/cards'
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
const balanceText = useBalanceText()
const draft = ref('')
const input = ref<HTMLInputElement | null>(null)
/** Prefix of the ids tying each card's steppers to the text that says how many are chosen. */
const countId = useId()
/** Ties the field that adds a card to its visible label. */
const inputId = useId()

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

/**
 * The copies chosen, in words, for screen readers: "1 of 2 coming in", or "2 coming in, not in
 * the deck list" for a card typed in by hand. It describes both steppers of the card, and stands
 * for the number and the "/2" that are shown.
 */
function countText(option: Option): string {
  const n = qty(option)
  return option.owned
    ? t(`matchup.count.${props.side}`, { n, owned: option.owned })
    : t(`matchup.count.${props.side}Typed`, { n })
}

/**
 * Reads out where a card and the plan stand after a change ("Kor Firewalker: 1 of 2 coming in.
 * 6 in, 5 out: take out 1 more."), also when the change did nothing because of the limit.
 */
function report(name: string): void {
  const option = options.value.find((o) => sameCard(o.name, name))
  if (!option) return
  announce(
    t('matchup.changed', {
      card: option.name,
      count: countText(option),
      balance: balanceText(totalQty(props.matchup.ins), totalQty(props.matchup.outs)),
    }),
  )
}

function change(option: Option, delta: number): void {
  store.changeCardQty(props.matchup.id, props.side, option.name, delta)
  report(option.name)
}

function submit(): void {
  const parsed = parseCardInput(draft.value)
  if (store.addCard(props.matchup.id, props.side, draft.value)) {
    draft.value = ''
    if (parsed) report(parsed.name)
  }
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
        v-for="(option, i) in options"
        :key="option.name.toLowerCase()"
        class="chip"
        :class="{ on: qty(option) > 0 }"
      >
        <!--
          A click on the name adds a copy too: a shortcut for the pointer only. The + button does
          the same from the keyboard and for screen readers, so the name stays plain text rather
          than a second tab stop.
        -->
        <!-- eslint-disable-next-line vuejs-accessibility/click-events-have-key-events, vuejs-accessibility/no-static-element-interactions -->
        <span class="name" @click="change(option, 1)">{{ option.name }}</span>
        <span v-if="option.owned" class="owned" aria-hidden="true" @click="change(option, 1)"
          >/{{ option.owned }}</span
        >
        <span :id="`${countId}-${i}`" class="sr-only">{{ countText(option) }}</span>
        <button
          type="button"
          class="step"
          :aria-disabled="qty(option) === 0"
          :aria-label="t('matchup.oneLess', { card: option.name })"
          :aria-describedby="`${countId}-${i}`"
          @click="change(option, -1)"
        >
          <Icon name="remove" />
        </button>
        <b aria-hidden="true">{{ qty(option) }}</b>
        <button
          type="button"
          class="step"
          :aria-disabled="isFull(option)"
          :aria-label="t('matchup.oneMore', { card: option.name })"
          :aria-describedby="`${countId}-${i}`"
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
      <label class="field-label" :for="inputId">{{ t(`matchup.addCard.${side}`) }}</label>
      <div class="add-row">
        <input
          :id="inputId"
          ref="input"
          v-model="draft"
          type="text"
          autocomplete="off"
          autocapitalize="words"
          spellcheck="false"
          :list="suggestions"
          :placeholder="t('matchup.cardExample')"
        />
        <button type="submit" class="btn">{{ t('matchup.addButton') }}</button>
      </div>
    </form>
  </section>
</template>

<style scoped>
.side {
  margin: 0 0 20px;
}

/*
  "Coming in" and its count, at the size of every field's label, in the colour of IN or OUT and
  followed by a line of it, as on the card.
*/
.side-head {
  display: flex;
  align-items: baseline;
  gap: 8px;
  margin-bottom: 8px;
}
.side-head h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
}
.side-head::after {
  content: '';
  flex: 1;
  align-self: center;
  height: 1px;
  background: currentColor;
}
.ins .side-head {
  color: var(--in);
}
.outs .side-head {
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
  position: relative;
  display: flex;
  align-items: center;
  border: 1px solid var(--line-strong);
  border-radius: var(--radius);
  background: var(--control);
  padding: 0 2px 0 12px;
  font-size: 16px;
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
  font-size: 14px;
  margin-right: 2px;
}
/* The name and the copies owned stay together on the left; the stepper goes to the right. */
.chip .step:first-of-type {
  margin-left: auto;
}
/* The size of every touch target in the app (--tap), also for these, the most pressed. */
.chip .step {
  width: var(--tap);
  height: var(--tap);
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

/* A field of its own under the cards: its label, then the name and the button that adds it. */
.add-card {
  display: grid;
  gap: 6px;
  margin-top: 12px;
}
.add-row {
  display: flex;
  gap: 8px;
}
.add-row input {
  flex: 1;
}

/* High contrast: cards in the plan keep a frame of their own, and unavailable steppers grey out. */
@media (forced-colors: active) {
  .ins .chip.on,
  .outs .chip.on {
    border-color: Highlight;
  }
  .chip .step[aria-disabled='true'] {
    color: GrayText;
  }
}
</style>
