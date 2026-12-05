import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import projects from '../content/projects.json'

const CX = 500
const CY = 325
const RX = 345
const RY = 228
const R = 31

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'governance', label: 'Governance' },
  { id: 'experience', label: 'Experience' },
  { id: 'data', label: 'Data and audit' },
  { id: 'automation', label: 'Automation' },
]

function buildGeometry() {
  const bySlug = {}
  const nodes = projects.map((project, index) => {
    const angle = -Math.PI / 2 + (index * 2 * Math.PI) / projects.length
    const ux = Math.cos(angle)
    const uy = Math.sin(angle)
    const node = {
      ...project,
      x: CX + RX * ux,
      y: CY + RY * uy,
      ux,
      uy,
    }
    bySlug[project.slug] = node
    return node
  })

  const seen = new Set()
  const edges = []
  nodes.forEach((project) => {
    project.related.forEach((relatedSlug) => {
      const other = bySlug[relatedSlug]
      if (!other) return
      const key = [project.slug, relatedSlug].sort().join('|')
      if (seen.has(key)) return
      seen.add(key)
      const mx = (project.x + other.x) / 2
      const my = (project.y + other.y) / 2
      const qx = CX + (mx - CX) * 0.32
      const qy = CY + (my - CY) * 0.32
      edges.push({
        a: project.slug,
        b: relatedSlug,
        accent: project.accent,
        d: `M${project.x} ${project.y} Q${qx} ${qy} ${other.x} ${other.y}`,
      })
    })
  })

  return { nodes, bySlug, edges }
}

function nodeLabel(node) {
  const side = Math.abs(node.ux) < 0.3 ? 'middle' : node.ux > 0 ? 'start' : 'end'
  let lx = node.x
  let ly = node.y
  if (side === 'middle') {
    ly = node.uy < 0 ? node.y - R - 26 : node.y + R + 26
  } else {
    lx = node.x + (node.ux > 0 ? 1 : -1) * (R + 14)
  }
  return {
    side,
    labelX: lx,
    labelY: ly - (side === 'middle' ? 0 : 8),
    subY: ly + (side === 'middle' ? 17 : 12),
  }
}

export default function Universe({ onOpenCase }) {
  const { nodes, bySlug, edges } = useMemo(buildGeometry, [])
  const [filter, setFilter] = useState('all')
  const [hovered, setHovered] = useState(null)
  const clearTimer = useRef(null)

  const cancelClear = useCallback(() => {
    if (clearTimer.current) {
      window.clearTimeout(clearTimer.current)
      clearTimer.current = null
    }
  }, [])

  const showPreview = useCallback(
    (slug) => {
      cancelClear()
      setHovered(slug)
    },
    [cancelClear],
  )

  const scheduleClear = useCallback(() => {
    cancelClear()
    clearTimer.current = window.setTimeout(() => setHovered(null), 260)
  }, [cancelClear])

  useEffect(() => cancelClear, [cancelClear])

  const hoveredProject = hovered ? bySlug[hovered] : null
  const relatedSlugs = useMemo(() => {
    if (!hovered) return null
    const set = new Set([hovered])
    edges.forEach((edge) => {
      if (edge.a === hovered || edge.b === hovered) {
        set.add(edge.a)
        set.add(edge.b)
      }
    })
    return set
  }, [hovered, edges])

  const matchesFilter = (project) => filter === 'all' || project.cats.includes(filter)

  return (
    <section id="universe">
      <div className="wrap">
        <div className="head reveal">
          <div>
            <span className="kicker" style={{ color: 'var(--mint)' }}>Project map</span>
            <h2 style={{ marginTop: '10px' }}>Nine platforms, one connected body of work.</h2>
          </div>
          <p>
            Dashed links show where projects share patterns, data or stakeholders. Hover to trace
            connections, click to open the case study.
          </p>
        </div>

        <div className="filters reveal">
          {FILTERS.map((item) => (
            <button
              key={item.id}
              className={`filter${filter === item.id ? ' active' : ''}`}
              data-filter={item.id}
              aria-pressed={filter === item.id ? 'true' : 'false'}
              onClick={() => setFilter(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="uni-stage reveal">
          <svg
            id="uni-svg"
            viewBox="-80 0 1160 660"
            role="group"
            aria-label="Network map of the nine case studies"
          >
            <defs>
              <linearGradient id="cg" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#82f3bd" />
                <stop offset="1" stopColor="#8bb8ff" />
              </linearGradient>
            </defs>

            <g>
              {nodes.map((node) => (
                <line
                  key={`spoke-${node.slug}`}
                  className="u-spoke"
                  x1={CX}
                  y1={CY}
                  x2={node.x}
                  y2={node.y}
                />
              ))}
            </g>

            <g>
              {edges.map((edge) => {
                const hot = hovered && (edge.a === hovered || edge.b === hovered)
                const dim = hovered && !hot
                return (
                  <path
                    key={`${edge.a}-${edge.b}`}
                    className={`u-edge${hot ? ' hl' : ''}${dim ? ' dim' : ''}`}
                    d={edge.d}
                    style={{ '--c': edge.accent }}
                  />
                )
              })}
            </g>

            <g>
              {nodes.map((node) => {
                const { side, labelX, labelY, subY } = nodeLabel(node)
                const dim = hovered ? !relatedSlugs.has(node.slug) : !matchesFilter(node)
                return (
                  <g
                    key={node.slug}
                    className={`u-node${hovered === node.slug ? ' hl' : ''}${dim ? ' dim' : ''}`}
                    tabIndex={0}
                    role="link"
                    aria-label={`Open case study: ${node.name}`}
                    data-go={node.slug}
                    style={{ '--c': node.accent }}
                    onPointerEnter={() => showPreview(node.slug)}
                    onPointerLeave={scheduleClear}
                    onFocus={() => showPreview(node.slug)}
                    onBlur={scheduleClear}
                    onClick={() => onOpenCase(node.slug)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault()
                        onOpenCase(node.slug)
                      }
                    }}
                  >
                    <circle className="halo" cx={node.x} cy={node.y} r={R + 16} />
                    <circle className="ring" cx={node.x} cy={node.y} r={R} />
                    <text className="nm" x={node.x} y={node.y}>{node.n}</text>
                    <text
                      className="lbl"
                      x={labelX}
                      y={labelY}
                      textAnchor={side}
                    >
                      {node.name}
                    </text>
                    <text
                      className="sublbl"
                      x={labelX}
                      y={subY}
                      textAnchor={side}
                    >
                      {node.short}
                    </text>
                  </g>
                )
              })}
            </g>

            <g className="u-core">
              <circle className="core-ring" cx={CX} cy={CY} r={58} />
              <circle className="core-ring r2" cx={CX} cy={CY} r={58} />
              <circle cx={CX} cy={CY} r={58} fill="url(#cg)" />
              <text x={CX} y={CY - 4}>SS</text>
              <text className="sub" x={CX} y={CY + 26} style={{ fill: '#08110d', opacity: 0.75 }}>
                9 projects
              </text>
            </g>
          </svg>
        </div>

        <div
          className="uni-info"
          id="uni-info"
          onPointerEnter={cancelClear}
          onPointerLeave={scheduleClear}
        >
          {hoveredProject ? (
            <>
              <div>
                <small>{hoveredProject.n} · {hoveredProject.role}</small>
                <strong>{hoveredProject.name}</strong>
                <p>{hoveredProject.tagline}</p>
              </div>
              <button
                type="button"
                className="btn primary"
                style={{ margin: 0 }}
                onClick={() => onOpenCase(hoveredProject.slug)}
              >
                Open case study →
              </button>
            </>
          ) : (
            <>
              <div>
                <small>Project map</small>
                <strong>Hover a project to preview it</strong>
                <p>
                  Each node is a case study. Links connect projects with shared dashboards, validation
                  patterns or stakeholders.
                </p>
              </div>
              <span className="legend">
                <span><i />Shared pattern</span>
              </span>
            </>
          )}
        </div>

        <div className="uni-cards grid g3">
          {nodes.map((project) => (
            <a
              key={project.slug}
              className="card pcard tilt"
              href={`#/${project.slug}/challenge`}
              data-go={project.slug}
              data-cat={project.cats.join(' ')}
              style={{ '--pc': project.accent, display: matchesFilter(project) ? 'flex' : 'none' }}
              onClick={(event) => {
                event.preventDefault()
                onOpenCase(project.slug)
              }}
            >
              <small>{project.n} · {project.short.toUpperCase()}</small>
              <h3>{project.name}</h3>
              <p>{project.tagline}</p>
              <span className="go">Read case study →</span>
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}
