import { onScopeDispose, readonly, ref, type Ref } from 'vue'

/**
 * Whether the media `query` matches, kept up to date as the window is resized or turned. For
 * layout changes CSS can't make on its own, such as moving a component elsewhere in the page.
 */
export function useMediaQuery(query: string): Readonly<Ref<boolean>> {
  const list = window.matchMedia(query)
  const matches = ref(list.matches)
  const update = (event: MediaQueryListEvent): void => {
    matches.value = event.matches
  }
  list.addEventListener('change', update)
  onScopeDispose(() => list.removeEventListener('change', update))
  return readonly(matches)
}
