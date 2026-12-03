import * as React from "react"

const WIDE_LAYOUT_QUERY = "(min-width: 1280px)"

function subscribe(onStoreChange: () => void) {
  const mediaQuery = window.matchMedia(WIDE_LAYOUT_QUERY)
  mediaQuery.addEventListener("change", onStoreChange)

  return () => mediaQuery.removeEventListener("change", onStoreChange)
}

function getSnapshot() {
  return window.matchMedia(WIDE_LAYOUT_QUERY).matches
}

/** True lorsque la sidebar persistante ne réduit pas excessivement le contenu. */
export function useWideLayout() {
  return React.useSyncExternalStore(subscribe, getSnapshot, () => true)
}
