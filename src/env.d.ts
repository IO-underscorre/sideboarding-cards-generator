/// <reference types="vite/client" />
/// <reference types="vite-plugin-pwa/vue" />

declare global {
  /** Chromium's install prompt event; not in the standard DOM typings. */
  interface BeforeInstallPromptEvent extends Event {
    readonly platforms: string[]
    readonly userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>
    prompt(): Promise<void>
  }

  interface WindowEventMap {
    beforeinstallprompt: BeforeInstallPromptEvent
  }
}

export {}
