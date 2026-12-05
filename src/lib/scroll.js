export function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function scrollToY(top, smooth = true) {
  window.scrollTo({
    top: Math.max(0, top),
    behavior: smooth && !prefersReducedMotion() ? 'smooth' : 'auto',
  })
}

export function scrollToId(id, offset = 84) {
  const node = document.getElementById(id)
  if (!node) return false
  const top = node.getBoundingClientRect().top + window.scrollY - offset
  scrollToY(top)
  return true
}

export function scrollToTop() {
  scrollToY(0)
}
