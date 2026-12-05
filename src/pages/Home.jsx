import { useCallback, useEffect, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import CaseSection from '../components/CaseSection.jsx'
import {
  Banter,
  Contact,
  Hero,
  Impact,
  Journey,
  Ticker,
} from '../components/HomeSections.jsx'
import Universe from '../components/Universe.jsx'
import projects from '../content/projects.json'
import { parseCasePath, SECTIONS } from '../lib/routes.js'
import { prefersReducedMotion, scrollToId, scrollToY } from '../lib/scroll.js'

function animateCounter(element) {
  const raw = element.getAttribute('data-count') || ''
  const match = raw.match(/^(\d+)(\D*)$/)
  if (!match) return () => {}

  const target = Number(match[1])
  const suffix = match[2]
  const start = performance.now()
  const duration = 1100
  let frame = 0

  element.textContent = '0'
  const tick = (now) => {
    const progress = Math.min((now - start) / duration, 1)
    element.textContent =
      Math.floor(target * (1 - (1 - progress) ** 3)) + (progress >= 1 ? suffix : '')
    if (progress < 1) frame = requestAnimationFrame(tick)
  }
  frame = requestAnimationFrame(tick)

  return () => {
    if (frame) cancelAnimationFrame(frame)
  }
}

export default function Home() {
  const location = useLocation()
  const navigate = useNavigate()
  const parsed = parseCasePath(location.pathname, projects)
  const { slug, section } = parsed
  const intent = useRef(null)
  const initialCaseRoute = useRef(parsed.isCaseRoute)

  const scrollToCaseTabs = useCallback(() => {
    const tabs = document.querySelector('#stage .vtabs')
    if (!tabs) return
    if (tabs.getBoundingClientRect().top < 90) {
      const top = tabs.getBoundingClientRect().top + window.scrollY - 82
      scrollToY(top)
    }
  }, [])

  const openCase = useCallback(
    (nextSlug, nextSection = 'challenge') => {
      const safeSection = SECTIONS.includes(nextSection) ? nextSection : 'challenge'
      const target = `/${nextSlug}/${safeSection}`
      if (location.pathname === target) {
        scrollToId('cases', 84)
        return
      }
      intent.current = 'case'
      navigate(target)
    },
    [location.pathname, navigate],
  )

  const changeSection = useCallback(
    (nextSection) => {
      if (!SECTIONS.includes(nextSection)) return
      const target = `/${slug}/${nextSection}`
      if (location.pathname === target) {
        scrollToCaseTabs()
        return
      }
      intent.current = 'tabs'
      navigate(target, { replace: true })
    },
    [location.pathname, navigate, scrollToCaseTabs, slug],
  )

  useEffect(() => {
    if (intent.current === 'case') {
      scrollToId('cases', 84)
    } else if (intent.current === 'tabs') {
      scrollToCaseTabs()
    }
    intent.current = null
  }, [location.pathname, scrollToCaseTabs, section])

  useEffect(() => {
    if (!initialCaseRoute.current) return undefined
    const timer = window.setTimeout(() => scrollToId('cases', 84), 120)
    return () => window.clearTimeout(timer)
  }, [])

  useEffect(() => {
    const onKeyDown = (event) => {
      if (!event.altKey || event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
      const index = projects.findIndex((project) => project.slug === slug)
      const nextIndex =
        event.key === 'ArrowRight' ? Math.min(index + 1, projects.length - 1) : Math.max(index - 1, 0)
      if (nextIndex === index) return
      event.preventDefault()
      openCase(projects[nextIndex].slug)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [openCase, slug])

  useEffect(() => {
    const reduced = prefersReducedMotion()
    const elements = Array.from(
      document.querySelectorAll('main > section .reveal, .hero .reveal, .ticker.reveal'),
    ).filter((element) => !element.closest('.stage'))

    if (reduced || !('IntersectionObserver' in window)) {
      elements.forEach((element) => element.classList.add('on'))
    } else {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('on')
              observer.unobserve(entry.target)
            }
          })
        },
        { threshold: 0.1 },
      )
      elements.forEach((element) => observer.observe(element))
      return () => observer.disconnect()
    }
    return undefined
  }, [])

  useEffect(() => {
    const counters = Array.from(document.querySelectorAll('#impact [data-count]'))
    if (!counters.length) return undefined

    if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
      counters.forEach((counter) => {
        counter.textContent = counter.getAttribute('data-count')
      })
      return undefined
    }

    const cleanups = []
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return
          cleanups.push(animateCounter(entry.target))
          observer.unobserve(entry.target)
        })
      },
      { threshold: 0.4 },
    )
    counters.forEach((counter) => observer.observe(counter))

    return () => {
      observer.disconnect()
      cleanups.forEach((cleanup) => cleanup())
    }
  }, [])

  return (
    <main id="top">
      <Hero onJumpToCase={openCase} />
      <Ticker />
      <Impact />
      <Banter />
      <Universe onOpenCase={openCase} />
      <CaseSection
        slug={slug}
        section={section}
        onOpenCase={openCase}
        onSectionChange={changeSection}
      />
      <Journey />
      <Contact />
    </main>
  )
}
