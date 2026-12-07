import { useEffect, useState } from 'react'
import { emailComposeUrl, siteConfig } from '../lib/config.js'
import { prefersReducedMotion, scrollToId } from '../lib/scroll.js'

const PHRASES = [
  'enterprise transformation.',
  'FMCG and CPG.',
  'Agile product delivery.',
  'process automation.',
  'AI-assisted analysis.',
]

const FACTS = [
  { value: '~5.6', label: 'Years in IT' },
  { value: '8 + 1', label: 'LTM apps + RCS8' },
  { value: '9', label: 'Releases in hypercare' },
  { value: '5', label: 'CVE modules delivered' },
]

export function Hero({ onJumpToCase }) {
  const [typed, setTyped] = useState('')

  useEffect(() => {
    if (prefersReducedMotion()) {
      setTyped(PHRASES[0])
      return undefined
    }

    let phrase = 0
    let char = 0
    let deleting = false
    let timer

    const step = () => {
      const current = PHRASES[phrase]
      if (!deleting && char < current.length) {
        char += 1
        setTyped(current.slice(0, char))
        timer = window.setTimeout(step, 65)
        return
      }
      if (!deleting) {
        deleting = true
        timer = window.setTimeout(step, 1300)
        return
      }
      if (char > 0) {
        char -= 1
        setTyped(current.slice(0, char))
        timer = window.setTimeout(step, 32)
        return
      }
      deleting = false
      phrase = (phrase + 1) % PHRASES.length
      timer = window.setTimeout(step, 260)
    }

    timer = window.setTimeout(step, 0)
    return () => window.clearTimeout(timer)
  }, [])

  return (
    <section className="hero">
      <div className="wrap grid2">
        <div className="reveal">
          <span className="pill" style={{ '--accent': '#82f3bd' }}>
            <span className="pulse" />
            Senior Business Analyst · Project Manager
          </span>
          <h1 style={{ margin: '24px 0' }}>
            Turning business complexity into <span className="grad">clear digital outcomes.</span>
          </h1>
          <p className="lead">
            Most businesses do not need more software. They need someone who can translate chaos into
            clarity. I work across <span className="type" id="type">{typed}</span>
          </p>
          <div className="btns">
            <a
              className="btn primary"
              href="#universe"
              onClick={(event) => {
                event.preventDefault()
                scrollToId('universe', 90)
              }}
            >
              Explore the project map ↓
            </a>
            <a
              className="btn"
              href="#/cve-portal/challenge"
              onClick={(event) => {
                event.preventDefault()
                onJumpToCase('cve-portal')
              }}
            >
              Jump into a case study →
            </a>
          </div>
          <span className="scrollcue">
            <i />
            Scroll to explore all nine case studies
          </span>
        </div>
        <aside className="portrait reveal">
          <span className="float f1"><b>9</b> case studies</span>
          <span className="float f2"><b>30+</b> fit-gap workshops</span>
          <span className="float f3"><b>100+</b> users trained</span>
          <div className="portrait-photo">
            {siteConfig.portraitUrl ? (
              <img
                src={siteConfig.portraitUrl}
                alt={siteConfig.portraitAlt}
                width="128"
                height="160"
                loading="eager"
                decoding="async"
                fetchPriority="high"
              />
            ) : (
              <div className="mono">SS</div>
            )}
          </div>
          <h3>Business analysis with delivery ownership.</h3>
          <p style={{ color: 'var(--muted)', marginTop: '10px', lineHeight: 1.7 }}>
            From discovery and fit-gap analysis to UAT, release and hypercare, I connect business intent
            with technology execution.
          </p>
          <div className="facts">
            {FACTS.map((fact) => (
              <div className="fact" key={fact.label}>
                <strong>{fact.value}</strong>
                <span>{fact.label}</span>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </section>
  )
}

export function Ticker() {
  const items = [
    'REQUIREMENT ENGINEERING',
    'FIT-GAP ANALYSIS',
    'AGILE DELIVERY',
    'SQL VALIDATION',
    'PORTFOLIO GOVERNANCE',
    'AI-ASSISTED BA',
  ]

  return (
    <div className="ticker reveal">
      <div className="track">
        {[...items, ...items].map((item, index) => (
          <span key={`${item}-${index}`}><b>✦</b> {item}</span>
        ))}
      </div>
    </div>
  )
}

const METRICS = [
  { value: '30+', label: 'Fit-gap workshops across BAT end markets' },
  { value: '100+', label: 'End-market users trained on RCS8' },
  { value: '9', label: 'Business releases supported through hypercare' },
  { value: '5', label: 'CVE Portal enhancement modules delivered' },
]

export function Impact() {
  return (
    <section id="impact">
      <div className="wrap">
        <div className="head reveal">
          <div>
            <span className="kicker" style={{ color: 'var(--mint)' }}>Evidence of impact</span>
            <h2 style={{ marginTop: '10px' }}>From documentation to adoption.</h2>
          </div>
          <p>
            Structured analysis, stakeholder alignment, SQL-backed validation and release governance
            across complex enterprise programmes.
          </p>
        </div>
        <div className="grid g4">
          {METRICS.map((metric) => (
            <div className="metric reveal tilt" key={metric.label}>
              <em data-count={metric.value}>0</em>
              <p>{metric.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Banter() {
  return (
    <section style={{ paddingTop: 0 }}>
      <div className="wrap">
        <div className="banter reveal">
          <span className="kicker" style={{ color: 'var(--mint)' }}>A small change, apparently</span>
          <blockquote>“Can we add one small change?”</blockquote>
          <p>
            Three weeks later: a new workflow, two integrations, one dashboard, and a very well-governed
            change request.
          </p>
        </div>
      </div>
    </section>
  )
}

const JOURNEY = [
  {
    period: '01 DEC 2024 → PRESENT',
    title: 'LTM (formerly LTIMindtree): Senior Business Analyst / Project Manager',
    body: 'Managing a portfolio of eight enterprise applications: Agile portfolio management, business continuity, background verification, customer experience, workplace seat booking, sales performance, learning management and ticket audit automation.',
  },
  {
    period: '26 MAR 2021 → 08 NOV 2024',
    title: 'ITC Infotech: Business Analyst',
    body: 'RCS8, a multi-market retail classification transformation for British American Tobacco: 30+ fit-gap workshops, 100+ users trained and hypercare for 9 releases.',
  },
]

export function Journey() {
  return (
    <section id="journey">
      <div className="wrap">
        <div className="head reveal">
          <div>
            <span className="kicker" style={{ color: 'var(--mint)' }}>Experience</span>
            <h2 style={{ marginTop: '10px' }}>Bridging stakeholders, systems and outcomes.</h2>
          </div>
        </div>
        <div className="tl">
          {JOURNEY.map((item) => (
            <div className="tl-item reveal" key={item.period}>
              <small>{item.period}</small>
              <h3>{item.title}</h3>
              <p>{item.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Contact() {
  return (
    <section id="contact">
      <div className="wrap">
        <div className="cta reveal">
          <span className="kicker" style={{ color: 'var(--mint)' }}>Let&apos;s build clarity</span>
          <h2 style={{ marginTop: '12px' }}>Have a transformation challenge worth solving?</h2>
          <p>Open to Senior Business Analyst, Product and transformation opportunities.</p>
          <div className="btns" style={{ justifyContent: 'center' }}>
            {emailComposeUrl ? (
              <a
                className="btn primary"
                target="_blank"
                rel="noopener noreferrer"
                href={emailComposeUrl}
              >
                Email me
              </a>
            ) : (
              <span className="btn" aria-disabled="true">Email me</span>
            )}
            {siteConfig.linkedinUrl ? (
              <a
                className="btn"
                target="_blank"
                rel="noopener noreferrer"
                href={siteConfig.linkedinUrl}
              >
                LinkedIn ↗
              </a>
            ) : null}
            <a
              className="btn"
              href="#top"
              onClick={(event) => {
                event.preventDefault()
                scrollToId('top', 0)
              }}
            >
              Back to top ↑
            </a>
            {siteConfig.resumeUrl ? (
              <a
                className="btn"
                href={siteConfig.resumeUrl}
                download={siteConfig.resumeFileName}
                target={siteConfig.resumeExternal ? '_blank' : undefined}
                rel={siteConfig.resumeExternal ? 'noopener noreferrer' : undefined}
              >
                Resume
              </a>
            ) : (
              <span className="btn" aria-disabled="true" title="Resume link is not configured">
                Resume
              </span>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
