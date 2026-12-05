import { useEffect, useState } from 'react'
import { usePreferences } from '../context/Preferences.jsx'
import { siteConfig } from '../lib/config.js'
import { scrollToId, scrollToTop } from '../lib/scroll.js'

const LINKS = [
  { id: 'impact', label: 'Impact' },
  { id: 'universe', label: 'Project map' },
  { id: 'cases', label: 'Case studies' },
  { id: 'journey', label: 'Experience' },
  { id: 'contact', label: 'Contact' },
]

export default function Nav() {
  const { light, evidence, toggleTheme, toggleEvidence } = usePreferences()
  const [active, setActive] = useState('')

  useEffect(() => {
    const sections = LINKS.map((link) => document.getElementById(link.id)).filter(Boolean)
    if (!('IntersectionObserver' in window)) return undefined

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id)
        })
      },
      { rootMargin: '-35% 0px -55% 0px' },
    )
    sections.forEach((section) => observer.observe(section))

    const clearNearTop = () => {
      if (window.scrollY < 320) setActive('')
    }
    window.addEventListener('scroll', clearNearTop, { passive: true })

    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', clearNearTop)
    }
  }, [])

  const jump = (event, id) => {
    event.preventDefault()
    scrollToId(id, 90)
  }

  return (
    <nav className="nav">
      <a
        className="brand"
        href="#top"
        onClick={(event) => {
          event.preventDefault()
          scrollToTop()
        }}
      >
        {siteConfig.shortName.toUpperCase()}<i>.</i>
      </a>
      <div className="links">
        {LINKS.map((link) => (
          <a
            key={link.id}
            href={`#${link.id}`}
            className={active === link.id ? 'on' : undefined}
            onClick={(event) => jump(event, link.id)}
          >
            {link.label}
          </a>
        ))}
      </div>
      <div className="nav-actions">
        <button
          className="icon"
          id="ev"
          aria-label="Toggle evidence tags"
          aria-pressed={evidence ? 'true' : 'false'}
          onClick={toggleEvidence}
        >
          {evidence ? 'Hide evidence tags' : 'Show evidence tags'}
        </button>
        <button
          className="icon"
          id="theme"
          aria-label="Toggle colour theme"
          aria-pressed={light ? 'true' : 'false'}
          onClick={toggleTheme}
        >
          {light ? 'Dark' : 'Light'}
        </button>
      </div>
    </nav>
  )
}
