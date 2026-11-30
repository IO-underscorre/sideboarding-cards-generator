import { computed, shallowRef } from 'vue'

/** The browser's install offer, kept until it is used; null where none was made. */
const deferred = shallowRef<BeforeInstallPromptEvent | null>(null)

// The event can fire before the app mounts, so listen as soon as this module loads.
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault()
    deferred.value = event
  })
  window.addEventListener('appinstalled', () => {
    deferred.value = null
  })
}

/**
 * Offers the browser's "install app" dialog where supported (Chrome, Edge, Android).
 * Safari has no such event: there the user adds the site from the Share menu.
 */
export function useInstallPrompt() {
  const canInstall = computed(() => deferred.value !== null)

  async function install(): Promise<void> {
    const event = deferred.value
    if (!event) return
    deferred.value = null
    await event.prompt()
    await event.userChoice.catch(() => undefined)
  }

  return { canInstall, install }
}
