<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, type Ref } from 'vue'
import { useTranslation } from '@/i18n/useTranslation'
import AppDialog from '@/components/ui/AppDialog.vue'
import RichText from '@/components/ui/RichText.vue'
import { CONTACT_EMAIL, LINKS, OWNER, PRIVACY_UPDATED, SOURCE_URL } from '@/site'

/**
 * About & privacy: who makes the site, the notice Wizards' Fan Content Policy asks for, the
 * privacy notice, the keyboard shortcuts and the credits. The ⓘ in the site bar opens it; so
 * does an address ending in #about or #privacy, which gives the privacy notice a link of its own
 * to share.
 */
const { t, d } = useTranslation()
const dialog = ref<InstanceType<typeof AppDialog> | null>(null)
const intro = ref<HTMLElement | null>(null)
const privacy = ref<HTMLElement | null>(null)

/**
 * The addresses that open the dialog, and the part each one scrolls to. No element has these
 * as ids, so the browser doesn't also scroll the page looking for one.
 */
const TARGETS: Record<string, Ref<HTMLElement | null>> = {
  '#about': intro,
  '#privacy': privacy,
}

/** The licences file next to index.html, wherever the site is served from. */
const licensesUrl = `${import.meta.env.BASE_URL}licenses.txt`

/** The keyboard shortcuts listed in the dialog, in order: keys in `about.keyboard` of en.ts. */
const SHORTCUTS = ['skip', 'undo', 'step', 'escape'] as const

/** Opens the dialog at the right part when the address ends in #about or #privacy. */
function openFromHash(): void {
  const target = TARGETS[location.hash]
  if (!target) return
  dialog.value?.open()
  target.value?.scrollIntoView({ block: 'start' })
}

/** Takes #about or #privacy off the address once closed, so the same link opens it again. */
function clearHash(): void {
  if (TARGETS[location.hash]) {
    history.replaceState(history.state, '', location.pathname + location.search)
  }
}

onMounted(() => {
  openFromHash()
  window.addEventListener('hashchange', openFromHash)
})
onBeforeUnmount(() => window.removeEventListener('hashchange', openFromHash))

defineExpose({
  /** Shows the dialog over the page, from the top. */
  open: () => {
    dialog.value?.open()
    intro.value?.scrollIntoView({ block: 'start' })
  },
})
</script>

<template>
  <AppDialog ref="dialog" :title="t('about.title')" @close="clearHash">
    <div ref="intro" class="part">
      <RichText keypath="about.intro">
        <template #owner>{{ OWNER }}</template>
      </RichText>
      <RichText keypath="about.contact">
        <template #email>
          <a :href="`mailto:${CONTACT_EMAIL}`">{{ CONTACT_EMAIL }}</a>
        </template>
      </RichText>
    </div>

    <section class="part">
      <h3>{{ t('about.unofficial.heading') }}</h3>
      <!-- In English in every language, as Wizards asks: lang lets screen readers read it so. -->
      <p lang="en">{{ t('about.unofficial.notice') }}</p>
      <RichText keypath="about.unofficial.trademarks">
        <template #policy>
          <a :href="LINKS.fanContentPolicy" target="_blank" rel="noreferrer">
            {{ t('about.unofficial.policy') }}
          </a>
        </template>
      </RichText>
    </section>

    <section ref="privacy" class="part">
      <h3>{{ t('about.privacy.heading') }}</h3>
      <p class="hint">
        {{ t('about.privacy.updated', { date: d(PRIVACY_UPDATED, 'longDate') }) }}
      </p>

      <h4>{{ t('about.privacy.device.heading') }}</h4>
      <p>{{ t('about.privacy.device.body') }}</p>

      <h4>{{ t('about.privacy.banner.heading') }}</h4>
      <p>{{ t('about.privacy.banner.body') }}</p>

      <h4>{{ t('about.privacy.delete.heading') }}</h4>
      <p>{{ t('about.privacy.delete.body') }}</p>

      <h4>{{ t('about.privacy.hosting.heading') }}</h4>
      <RichText keypath="about.privacy.hosting.body">
        <template #policy>
          <a :href="LINKS.githubPrivacy" target="_blank" rel="noreferrer">
            {{ t('about.privacy.hosting.policy') }}
          </a>
        </template>
      </RichText>

      <h4>{{ t('about.privacy.email.heading') }}</h4>
      <p>{{ t('about.privacy.email.body') }}</p>

      <h4>{{ t('about.privacy.rights.heading') }}</h4>
      <RichText keypath="about.privacy.rights.body">
        <template #owner>{{ OWNER }}</template>
        <template #email>
          <a :href="`mailto:${CONTACT_EMAIL}`">{{ CONTACT_EMAIL }}</a>
        </template>
        <template #authority>
          <!-- An Italian name: lang lets screen readers pronounce it as such. -->
          <a :href="LINKS.garante" target="_blank" rel="noreferrer" lang="it">
            {{ t('about.privacy.rights.authority') }}
          </a>
        </template>
      </RichText>
    </section>

    <section class="part">
      <h3>{{ t('about.keyboard.heading') }}</h3>
      <dl class="keys">
        <div v-for="shortcut in SHORTCUTS" :key="shortcut">
          <dt>{{ t(`about.keyboard.${shortcut}.keys`) }}</dt>
          <dd>{{ t(`about.keyboard.${shortcut}.action`) }}</dd>
        </div>
      </dl>
    </section>

    <section class="part">
      <h3>{{ t('about.credits.heading') }}</h3>
      <p>{{ t('about.credits.fonts') }}</p>
      <RichText keypath="about.credits.icons">
        <template #license>
          <a :href="LINKS.apacheLicense" target="_blank" rel="noreferrer">
            {{ t('about.credits.apache') }}
          </a>
        </template>
      </RichText>
      <p>{{ t('about.credits.libraries') }}</p>
      <RichText keypath="about.credits.licenses">
        <template #file>
          <a :href="licensesUrl" target="_blank">licenses.txt</a>
        </template>
      </RichText>
      <RichText keypath="about.credits.code">
        <template #github>
          <a :href="SOURCE_URL" target="_blank" rel="noreferrer">{{ t('about.credits.github') }}</a>
        </template>
      </RichText>
    </section>
  </AppDialog>
</template>

<style scoped>
.part {
  padding: 18px 0;
  border-top: 1px solid var(--line);
  font-size: 15px;
  /* Room above a part the dialog scrolls to, so it doesn't stick to the header. */
  scroll-margin-top: 10px;
}
.part:first-child {
  padding-top: 4px;
  border-top: 0;
}
.part:last-child {
  padding-bottom: 0;
}

h3 {
  margin: 0 0 8px;
  font: 700 18px/1.25 var(--font-title);
}
h4 {
  margin: 16px 0 4px;
  font-size: 15px;
  font-weight: 600;
}
p {
  margin: 0 0 8px;
}
p:last-child {
  margin-bottom: 0;
}

/* Keys on the left, what they do on the right; stacked on phones. */
.keys {
  display: grid;
  gap: 8px;
  margin: 0;
}
.keys div {
  display: grid;
  grid-template-columns: minmax(0, 9em) minmax(0, 1fr);
  gap: 12px;
}
.keys dt {
  font-weight: 600;
}
.keys dd {
  margin: 0;
}
@media (max-width: 600px) {
  .keys div {
    grid-template-columns: minmax(0, 1fr);
    gap: 0;
  }
}
</style>
