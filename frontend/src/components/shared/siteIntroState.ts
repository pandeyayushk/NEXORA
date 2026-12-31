let introActive = false
const listeners = new Set<() => void>()

export function isSiteIntroActive() {
  return introActive
}

export function startSiteIntro() {
  introActive = true
}

export function markSiteIntroOpening() {
  if (!introActive) return
  introActive = false
  for (const listener of listeners) listener()
}

export function subscribeSiteIntroOpening(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
