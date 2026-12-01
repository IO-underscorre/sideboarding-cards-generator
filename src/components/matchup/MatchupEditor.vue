<script setup lang="ts">
import { computed, nextTick, ref, useId } from 'vue'
import { useTranslation } from '@/i18n/useTranslation'
import { announce } from '@/composables/useAnnouncer'
import { useToast } from '@/composables/useToast'
import { totalQty } from '@/domain/cards'
import { LIMITS, type Matchup } from '@/domain/types'
import { fileToArt } from '@/services/image'
import { useDecksStore } from '@/stores/decks'
import ToggleSwitch from '@/components/ui/ToggleSwitch.vue'
import BalanceHint from './BalanceHint.vue'
import CardPicker from './CardPicker.vue'
import ColorPicker from './ColorPicker.vue'

const props = defineProps<{
  /** The matchup being edited; edits name it by id, see the store. */
  matchup: Matchup
}>()

const { t } = useTranslation()
const store = useDecksStore()
const { show } = useToast()
const nameInput = ref<HTMLInputElement | null>(null)
const artInput = ref<HTMLInputElement | null>(null)
const artButton = ref<HTMLButtonElement | null>(null)
/** Links both card pickers to the list of card names in the deck. */
const suggestions = useId()
/** Ids tying fields and groups to their labels, switches and hints. */
const ids = {
  subtitle: useId(),
  subtitleLabel: useId(),
  colors: useId(),
  notes: useId(),
  notesLabel: useId(),
  notesHint: useId(),
  image: useId(),
}

const isFirst = computed(() => store.matchupPosition === 0)
const isLast = computed(() => store.matchupPosition === store.deck.matchups.length - 1)

function onText(field: 'name' | 'subtitle' | 'notes', event: Event): void {
  const value = (event.target as HTMLInputElement | HTMLTextAreaElement).value
  store.updateMatchup(props.matchup.id, field, value)
}

async function onArt(event: Event): Promise<void> {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file) return
  // Resizing takes a moment: by the time it's done another matchup may be selected.
  const matchupId = props.matchup.id
  // "Change image" or "Add image", as the button said when it was pressed.
  const replacing = Boolean(props.matchup.art)
  try {
    store.setArtImage(matchupId, await fileToArt(file))
    announce(t(replacing ? 'matchup.imageChanged' : 'matchup.imageAdded'))
  } catch {
    show(t('toast.imageFailed'))
  }
}

/** "Remove image" goes away with the image: the focus moves to "Add image", in its place. */
async function removeArt(): Promise<void> {
  store.clearArt(props.matchup.id)
  await nextTick()
  artButton.value?.focus()
  announce(t('matchup.imageRemoved'))
}

/**
 * Moves the matchup in the print order and says where it went: the button keeps the focus,
 * but the tabs and the print sheet change elsewhere on the page.
 */
function move(direction: 1 | -1): void {
  const before = store.matchupPosition
  store.moveMatchup(props.matchup.id, direction)
  if (store.matchupPosition === before) return
  announce(
    t('matchup.moved', {
      position: store.matchupPosition + 1,
      total: store.deck.matchups.length,
    }),
  )
}

function deleteMatchup(): void {
  store.deleteMatchup(props.matchup.id)
  show(t('toast.matchupDeleted'), { undoable: true })
}

defineExpose({
  /** Puts the cursor in the opponent field, for a matchup just added. */
  focusName: () => nameInput.value?.focus(),
})
</script>

<template>
  <div>
    <div class="grid2">
      <label class="field">
        <span class="field-label">{{ t('matchup.opponent') }}</span>
        <input
          ref="nameInput"
          type="text"
          autocomplete="off"
          autocapitalize="words"
          spellcheck="false"
          :maxlength="LIMITS.matchupName"
          :value="matchup.name"
          :placeholder="t('matchup.opponentPlaceholder')"
          @input="onText('name', $event)"
        />
      </label>
      <div class="field">
        <div class="field-head">
          <label :id="ids.subtitleLabel" :for="ids.subtitle" class="field-label">
            {{ t('matchup.subtitle') }}
          </label>
          <ToggleSwitch
            :model-value="matchup.showSubtitle"
            :label="t('matchup.onCard')"
            :labelledby="ids.subtitleLabel"
            @update:model-value="store.showOnCard(matchup.id, 'subtitle', $event)"
          />
        </div>
        <input
          :id="ids.subtitle"
          type="text"
          autocomplete="off"
          :disabled="!matchup.showSubtitle"
          :maxlength="LIMITS.subtitle"
          :value="matchup.subtitle"
          :placeholder="t('card.subtitle', { deck: store.deck.name || t('card.myDeck') })"
          @input="onText('subtitle', $event)"
        />
      </div>
    </div>

    <div class="field">
      <span :id="ids.colors" class="field-label">{{ t('matchup.colors') }}</span>
      <ColorPicker
        :aria-labelledby="ids.colors"
        :colors="matchup.colors"
        @toggle="store.toggleColor(matchup.id, $event)"
      />
    </div>

    <CardPicker side="ins" :matchup="matchup" :pool="store.pools.side" :suggestions="suggestions" />
    <CardPicker
      side="outs"
      :matchup="matchup"
      :pool="store.pools.main"
      :suggestions="suggestions"
    />
    <datalist :id="suggestions">
      <option v-for="name in store.knownCardNames" :key="name" :value="name" />
    </datalist>
    <BalanceHint :ins="totalQty(props.matchup.ins)" :outs="totalQty(props.matchup.outs)" />

    <div class="field">
      <div class="field-head">
        <label :id="ids.notesLabel" :for="ids.notes" class="field-label">
          {{ t('matchup.notes') }}
        </label>
        <ToggleSwitch
          :model-value="matchup.showNotes"
          :label="t('matchup.onCard')"
          :labelledby="ids.notesLabel"
          @update:model-value="store.showOnCard(matchup.id, 'notes', $event)"
        />
      </div>
      <textarea
        :id="ids.notes"
        rows="3"
        :maxlength="LIMITS.notes"
        :aria-describedby="matchup.showNotes ? undefined : ids.notesHint"
        :value="matchup.notes"
        @input="onText('notes', $event)"
      />
      <span v-if="!matchup.showNotes" :id="ids.notesHint" class="hint">
        {{ t('matchup.notesOffCard') }}
      </span>
    </div>

    <div class="field">
      <span :id="ids.image" class="field-label">{{ t('matchup.image') }}</span>
      <div class="row" role="group" :aria-labelledby="ids.image">
        <button ref="artButton" type="button" class="btn" @click="artInput?.click()">
          {{ matchup.art ? t('matchup.changeImage') : t('matchup.addImage') }}
        </button>
        <button v-if="matchup.art" type="button" class="btn" @click="removeArt">
          {{ t('matchup.removeImage') }}
        </button>
      </div>
      <!-- Hidden, opened by the button above; named after the field all the same. -->
      <input
        ref="artInput"
        type="file"
        accept="image/*"
        hidden
        :aria-label="t('matchup.image')"
        @change="onArt"
      />
    </div>

    <!--
      Moving to either end makes a move button unavailable: aria-disabled, not disabled, so it
      keeps the focus of whoever pressed it.
    -->
    <div class="row buttons actions">
      <button type="button" class="btn" :aria-disabled="isFirst" @click="move(-1)">
        {{ t('matchup.moveUp') }}
      </button>
      <button type="button" class="btn" :aria-disabled="isLast" @click="move(1)">
        {{ t('matchup.moveDown') }}
      </button>
      <button type="button" class="btn" @click="store.duplicateMatchup(matchup.id)">
        {{ t('matchup.duplicate') }}
      </button>
      <button type="button" class="btn danger" @click="deleteMatchup">
        {{ t('matchup.delete') }}
      </button>
    </div>
  </div>
</template>

<style scoped>
/* A field's label, with the switch that puts it on the card or leaves it off, at the right. */
.field-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

/* The notes grow with what is written, from three lines, instead of scrolling inside. */
textarea {
  field-sizing: content;
  min-height: calc(3lh + 22px);
}

.actions {
  margin-top: 8px;
  padding-top: 16px;
  border-top: 1px solid var(--line);
}
</style>
