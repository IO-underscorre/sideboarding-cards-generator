<script setup lang="ts">
import { computed, ref } from 'vue'
import { useTranslation } from '@/i18n/useTranslation'
import { qtyOf, sameCard, totalQty } from '@/domain/cards'
import { LIMITS, type CardEntry, type Matchup, type Side } from '@/domain/types'
import { useDecksStore } from '@/stores/decks'

const props = defineProps<{
  side: Side
  matchup: Matchup
  /** Cards that can be picked: the sideboard for "in", the main deck for "out". */
  pool: readonly CardEntry[]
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

/** Never more copies than the list has. */
function change(option: Option, delta: number): void {
  const current = qty(option)
  const max = option.owned || LIMITS.unlistedCopies
  const next = Math.max(0, Math.min(max, current + delta))
  if (next !== current) store.setCardQty(props.side, option.name, next)
}

function submit(): void {
  if (store.addCard(props.side, draft.value)) draft.value = ''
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
          :aria-label="t('matchup.oneLess', { card: option.name })"
          @click="change(option, -1)"
        >
          −
        </button>
        <b>{{ qty(option) }}</b>
        <button
          type="button"
          class="step"
          :aria-label="t('matchup.oneMore', { card: option.name })"
          @click="change(option, 1)"
        >
          +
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
        list="known-cards"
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

.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.chip {
  display: inline-flex;
  align-items: center;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--field);
  padding: 0 2px 0 12px;
  font-size: 15px;
}
.chip .name {
  cursor: pointer;
  padding: 8px 4px 8px 0;
}
.chip .owned {
  cursor: pointer;
  color: var(--mute);
  font-size: 13px;
  margin-right: 2px;
}
.chip .step {
  width: 40px;
  height: 40px;
  border: 0;
  background: none;
  font-size: 20px;
  line-height: 1;
  cursor: pointer;
  border-radius: 8px;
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
  background: color-mix(in srgb, var(--in) 13%, var(--field));
}
.outs .chip.on {
  border-color: var(--out);
  background: color-mix(in srgb, var(--out) 12%, var(--field));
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
