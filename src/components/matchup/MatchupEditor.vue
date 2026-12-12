<script setup lang="ts">
import { computed, nextTick, ref, useId } from 'vue'
import { useTranslation } from '@/i18n/useTranslation'
import { announce } from '@/composables/useAnnouncer'
import { useToast } from '@/composables/useToast'
import { totalQty } from '@/domain/cards'
import { sideOfNumber } from '@/domain/pairs'
import { LIMITS, type Matchup } from '@/domain/types'
import { fileToArt } from '@/services/image'
import { useDecksStore } from '@/stores/decks'
import Icon from '@/components/ui/Icon.vue'
import InfoTip from '@/components/ui/InfoTip.vue'
import ToggleSwitch from '@/components/ui/ToggleSwitch.vue'
import BalanceHint from './BalanceHint.vue'
import CardPicker from './CardPicker.vue'
import ColorPicker from './ColorPicker.vue'

const props = defineProps<{
  /** The matchup being edited; edits name it by id, see the store. */
  matchup: Matchup
}>()

const emit = defineEmits<{
  /** "Add a second face" was pressed: the parent asks for the kind of card and the face. */
  addFace: []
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
  subtitleHint: useId(),
  colors: useId(),
  notes: useId(),
  notesLabel: useId(),
  notesHint: useId(),
  image: useId(),
  card: useId(),
  face: useId(),
}
/** What the card prints for an empty subtitle, as its "i" says. */
const subtitleExample = computed(() =>
  t('card.subtitle', { deck: store.deck.name || t('card.myDeck') }),
)

/** The button that adds a second face, or takes the card apart: it keeps the focus either way. */
const faceButton = ref<HTMLButtonElement | null>(null)

/** The number of this matchup's card: moves go card by card, a double-faced card whole. */
const number = computed(() => store.numbers[store.matchupPosition])
const isFirst = computed(() => (number.value?.position ?? 1) === 1)
const isLast = computed(() => (number.value?.position ?? 1) === store.cards.length)
/** Where this matchup is printed on a two-faced card; null on a single card. */
const side = computed(() => sideOfNumber(number.value))
/** Whether this matchup is a half of a split card, which prints no notes and no image. */
const isSplit = computed(() => number.value?.layout === 'split')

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
  if (store.matchupPosition === before || !number.value) return
  announce(t('matchup.moved', { position: number.value.position, total: number.value.total }))
}

/** The focus stays on the button; the tabs and the preview change elsewhere on the page. */
function swapFaces(): void {
  store.swapFaces(props.matchup.id)
  if (side.value) {
    const message = isSplit.value ? 'matchup.pair.swappedSplit' : 'matchup.pair.swapped'
    announce(t(message, { side: t(`matchup.pair.sides.${side.value}`) }))
  }
}

/**
 * Turns a double-faced card into a split card, or the reverse. The button stays where it is,
 * with the focus, and says the reverse; the preview changes elsewhere on the page.
 */
function toggleLayout(): void {
  const split = !isSplit.value
  store.setPairLayout(props.matchup.id, split ? 'split' : 'dfc')
  announce(t(split ? 'matchup.pair.madeSplit' : 'matchup.pair.madeDfc'))
}

/** The button goes away with the pair: the focus moves to "Add a second face", in its place. */
async function separateFaces(): Promise<void> {
  store.separateFaces(props.matchup.id)
  await nextTick()
  faceButton.value?.focus()
  announce(t('matchup.pair.separated'))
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
    <!--
      The printed card this matchup is on, and what can be done to it: where it goes in the print
      order and how many faces it has. Always here, and as tall above its buttons on every card,
      so that they keep their places: the moves, then Add a second face and Make two single cards
      in one slot, on a row of its own; the commands of a two-faced card come on the row under
      them.
    -->
    <div class="card-box" role="group" :aria-labelledby="`${ids.card} ${ids.face}`">
      <div>
        <p :id="ids.card" class="card-title">
          {{ t('mat.positionLong', { current: number?.position ?? 1, total: number?.total ?? 1 }) }}
        </p>
        <p :id="ids.face" class="card-face">
          {{ t(side ? `matchup.pair.${side}` : 'matchup.pair.single') }}
        </p>
      </div>
      <!--
        Moving to either end makes a move button unavailable: aria-disabled, not disabled, so it
        keeps the focus of whoever pressed it.
      -->
      <div class="row buttons">
        <button type="button" class="btn" :aria-disabled="isFirst" @click="move(-1)">
          <Icon name="arrow_back" />{{ t('matchup.moveUp') }}
        </button>
        <button type="button" class="btn" :aria-disabled="isLast" @click="move(1)">
          <Icon name="arrow_forward" />{{ t('matchup.moveDown') }}
        </button>
        <button
          ref="faceButton"
          type="button"
          class="btn wide"
          @click="side ? separateFaces() : emit('addFace')"
        >
          <Icon :name="side ? 'call_split' : 'add'" />
          {{ side ? t('matchup.pair.separate') : t('matchup.pair.add') }}
        </button>
        <template v-if="side">
          <button type="button" class="btn" @click="swapFaces">
            <Icon name="swap_horiz" />
            {{ t(isSplit ? 'matchup.pair.swapSplit' : 'matchup.pair.swap') }}
          </button>
          <button type="button" class="btn" @click="toggleLayout">
            <Icon :name="isSplit ? 'flip' : 'splitscreen'" />
            {{ t(isSplit ? 'matchup.pair.toDfc' : 'matchup.pair.toSplit') }}
          </button>
        </template>
      </div>
      <!-- Under the buttons, so that it moves none of them when the card becomes a split card. -->
      <p v-if="isSplit" class="hint">{{ t('matchup.pair.splitHint') }}</p>
    </div>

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

    <!--
      Laid out like the notes: off the card, the subtitle stays editable, since the text guide
      still has it, and the hint under the field says so.
    -->
    <div class="field">
      <div class="field-head">
        <div class="label-info">
          <label :id="ids.subtitleLabel" :for="ids.subtitle" class="field-label">
            {{ t('matchup.subtitle') }}
          </label>
          <InfoTip :label="t('app.moreInfo', { field: t('matchup.subtitle') })">
            <p>{{ t('matchup.subtitleInfo', { example: subtitleExample }) }}</p>
          </InfoTip>
        </div>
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
        :maxlength="LIMITS.subtitle"
        :aria-describedby="matchup.showSubtitle ? undefined : ids.subtitleHint"
        :value="matchup.subtitle"
        :placeholder="t('matchup.subtitlePlaceholder')"
        @input="onText('subtitle', $event)"
      />
      <span v-if="!matchup.showSubtitle" :id="ids.subtitleHint" class="hint">
        {{ t('matchup.subtitleOffCard') }}
      </span>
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
        <div class="label-info">
          <label :id="ids.notesLabel" :for="ids.notes" class="field-label">
            {{ t('matchup.notes') }}
          </label>
          <InfoTip :label="t('app.moreInfo', { field: t('matchup.notes') })">
            <p>{{ t(isSplit ? 'matchup.notesInfoSplit' : 'matchup.notesInfo') }}</p>
          </InfoTip>
        </div>
        <!-- A half of a split card has no room for notes: they are never on it. -->
        <ToggleSwitch
          v-if="!isSplit"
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
        :aria-describedby="matchup.showNotes && !isSplit ? undefined : ids.notesHint"
        :placeholder="t('matchup.notesPlaceholder')"
        :value="matchup.notes"
        @input="onText('notes', $event)"
      />
      <span v-if="isSplit" :id="ids.notesHint" class="hint">
        {{ t('matchup.notesOffSplit') }}
      </span>
      <span v-else-if="!matchup.showNotes" :id="ids.notesHint" class="hint">
        {{ t('matchup.notesOffCard') }}
      </span>
    </div>

    <!-- A half of a split card prints no image: the field comes back on a double-faced card. -->
    <div v-if="!isSplit" class="field">
      <span :id="ids.image" class="field-label">{{ t('matchup.image') }}</span>
      <!-- Add image and Change image in one slot; Remove image comes beside it, in the other. -->
      <div class="row buttons" role="group" :aria-labelledby="ids.image">
        <button ref="artButton" type="button" class="btn" @click="artInput?.click()">
          <Icon :name="matchup.art ? 'image_arrow_up' : 'add_photo_alternate'" />
          {{ matchup.art ? t('matchup.changeImage') : t('matchup.addImage') }}
        </button>
        <button v-if="matchup.art" type="button" class="btn" @click="removeArt">
          <Icon name="hide_image" />{{ t('matchup.removeImage') }}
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

    <!-- What can be done to this matchup alone, whatever card it is on. -->
    <div class="row buttons actions">
      <button type="button" class="btn" @click="store.duplicateMatchup(matchup.id)">
        <Icon name="content_copy" />{{ t('matchup.duplicate') }}
      </button>
      <button type="button" class="btn danger" @click="deleteMatchup">
        <Icon name="delete" />{{ t('matchup.delete') }}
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

/* Set apart above the fields: it is about the whole printed card, not this face. */
.card-box {
  display: grid;
  gap: 10px;
  margin-bottom: 20px;
  padding: 12px 14px;
  border: 1px solid var(--line-strong);
  border-radius: var(--radius);
}
.card-title,
.card-face {
  margin: 0;
}
.card-title {
  font-weight: 600;
}

.actions {
  margin-top: 8px;
  padding-top: 16px;
  border-top: 1px solid var(--line);
}
</style>
