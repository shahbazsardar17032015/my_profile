import { useEffect, useRef } from 'react'
import projects from '../content/projects.json'
import CaseStage from './CaseStage.jsx'

export default function CaseSection({ slug, section, onOpenCase, onSectionChange }) {
  const railRef = useRef(null)
  const project = projects.find((item) => item.slug === slug) || projects[0]

  useEffect(() => {
    const rail = railRef.current
    if (!rail) return
    const active = rail.querySelector('a.active')
    if (active) {
      rail.scrollTo({
        left: Math.max(0, active.offsetLeft - 40),
        behavior: 'smooth',
      })
    }
  }, [slug])

  return (
    <section id="cases" style={{ paddingTop: 30, '--accent': project.accent }}>
      <div className="wrap">
        <div className="head reveal">
          <div>
            <span className="kicker" style={{ color: 'var(--mint)' }}>Case studies</span>
            <h2 style={{ marginTop: '10px' }}>Read each one in place.</h2>
          </div>
          <p>
            Pick a project, then move through challenge, role, journey, solution, rules, outcomes and
            roadmap. Tip: Alt + ← / → switches project.
          </p>
        </div>
        <div className="hub">
          <nav className="rail" aria-label="Case studies" ref={railRef}>
            <div className="rail-title">9 case studies</div>
            {projects.map((project) => (
              <a
                key={project.slug}
                href={`#/${project.slug}/challenge`}
                className={project.slug === slug ? 'active' : undefined}
                data-go={project.slug}
                data-slug={project.slug}
                style={{ '--pc': project.accent }}
                onClick={(event) => {
                  event.preventDefault()
                  onOpenCase(project.slug)
                }}
              >
                <b>{project.n}</b>
                <span>
                  <strong>{project.name}</strong>
                  <small>{project.short}</small>
                </span>
              </a>
            ))}
          </nav>
          <CaseStage
            key={slug}
            slug={slug}
            section={section}
            onSectionChange={onSectionChange}
            onOpenCase={onOpenCase}
          />
        </div>
      </div>
    </section>
  )
}
