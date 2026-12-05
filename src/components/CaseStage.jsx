import { useEffect, useLayoutEffect, useRef } from 'react'
import { caseHtml } from '../content/cases/index.js'
import { prefersReducedMotion } from '../lib/scroll.js'

function addFlowKey(root) {
  root.querySelectorAll('.sub').forEach((heading) => {
    if (heading.textContent.trim() !== 'Key process flows') return
    const firstFlow = heading.nextElementSibling
    if (!firstFlow || !firstFlow.classList.contains('flow')) return
    if (heading.nextElementSibling?.classList.contains('flow-key')) return

    const note = document.createElement('div')
    note.className = 'flow-key'
    note.setAttribute('role', 'note')

    const mark = document.createElement('b')
    mark.setAttribute('aria-hidden', 'true')
    mark.textContent = '?'

    const text = document.createElement('span')
    const strong = document.createElement('strong')
    strong.textContent = 'What does “?” mean? '
    text.appendChild(strong)
    text.appendChild(
      document.createTextNode(
        'It marks a decision or validation checkpoint: check that condition before the process moves on. For example, “Feedback submitted?” means feedback must be submitted before the visit can be completed.',
      ),
    )

    note.appendChild(mark)
    note.appendChild(text)
    heading.parentNode.insertBefore(note, firstFlow)
  })
}

function setupAccessibleTabs(root, slug) {
  root.querySelectorAll('.tabs, .ba, .vtabs').forEach((list) => {
    const kind = list.classList.contains('ba')
      ? 'ba'
      : list.classList.contains('vtabs')
        ? 'vtabs'
        : 'tabs'
    const buttons = Array.from(list.querySelectorAll('button'))
    list.setAttribute('role', 'tablist')

    buttons.forEach((button, index) => {
      const attribute = kind === 'ba' ? 'data-pane' : kind === 'vtabs' ? 'data-sec' : 'data-tab'
      const panelKey = button.getAttribute(attribute)
      if (!panelKey) return

      const panel =
        kind === 'vtabs'
          ? root.querySelector(`.pane[data-sec="${panelKey}"]`)
          : root.querySelector(`[id="${panelKey}"]`)
      if (!panel) return

      button.id = `tab-${slug}-${kind}-${panelKey}`
      if (!panel.id) panel.id = `panel-${slug}-${kind}-${panelKey}`
      button.setAttribute('role', 'tab')
      button.setAttribute('aria-controls', panel.id)
      button.setAttribute('aria-selected', button.classList.contains('active') ? 'true' : 'false')
      button.tabIndex = button.classList.contains('active') ? 0 : -1

      panel.setAttribute('role', 'tabpanel')
      panel.setAttribute('aria-labelledby', button.id)
      panel.tabIndex = 0

      button.onkeydown = (event) => {
        let next = index
        if (event.key === 'ArrowRight') next = (index + 1) % buttons.length
        else if (event.key === 'ArrowLeft') next = (index - 1 + buttons.length) % buttons.length
        else if (event.key === 'Home') next = 0
        else if (event.key === 'End') next = buttons.length - 1
        else return
        event.preventDefault()
        buttons[next].focus()
        buttons[next].click()
      }
    })
  })
}

function animateCounters(root) {
  const frames = []
  const reduced = prefersReducedMotion()

  root.querySelectorAll('[data-count]').forEach((element) => {
    const raw = element.getAttribute('data-count') || ''
    const match = raw.match(/^(\d+)(\D*)$/)
    if (!match) return

    const target = Number(match[1])
    const suffix = match[2]

    if (reduced) {
      element.textContent = raw
      return
    }

    const start = performance.now()
    const duration = 1100
    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1)
      element.textContent =
        Math.floor(target * (1 - (1 - progress) ** 3)) + (progress >= 1 ? suffix : '')
      if (progress < 1) frames.push(requestAnimationFrame(tick))
    }
    frames.push(requestAnimationFrame(tick))
  })

  return () => frames.forEach((frame) => cancelAnimationFrame(frame))
}

export default function CaseStage({ slug, section, onSectionChange, onOpenCase }) {
  const rootRef = useRef(null)
  const html = caseHtml[slug] || ''

  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root) return undefined
    root.innerHTML = html
    addFlowKey(root)
    setupAccessibleTabs(root, slug)
    return animateCounters(root)
  }, [slug, html])

  useEffect(() => {
    const root = rootRef.current
    if (!root) return

    root.querySelectorAll('.vtabs button').forEach((button) => {
      const active = button.getAttribute('data-sec') === section
      button.classList.toggle('active', active)
      button.setAttribute('aria-selected', active ? 'true' : 'false')
      button.tabIndex = active ? 0 : -1
    })
    root.querySelectorAll('.pane').forEach((pane) => {
      pane.classList.toggle('show', pane.getAttribute('data-sec') === section)
    })
  }, [slug, section])

  useEffect(() => {
    const root = rootRef.current
    if (!root) return undefined

    const onClick = (event) => {
      const target = event.target
      if (!(target instanceof Element)) return

      const vtab = target.closest('.vtabs button')
      if (vtab) {
        onSectionChange(vtab.getAttribute('data-sec'))
        return
      }

      const jump = target.closest('[data-sec-jump]')
      if (jump) {
        onSectionChange(jump.getAttribute('data-sec-jump'))
        return
      }

      const go = target.closest('[data-go]')
      if (go) {
        event.preventDefault()
        onOpenCase(go.getAttribute('data-go'), go.getAttribute('data-sec') || 'challenge')
        return
      }

      const tab = target.closest('.tab')
      if (tab) {
        const list = tab.parentNode
        const host = list.parentNode
        list.querySelectorAll('.tab').forEach((item) => {
          item.classList.remove('active')
          item.setAttribute('aria-selected', 'false')
          item.tabIndex = -1
        })
        tab.classList.add('active')
        tab.setAttribute('aria-selected', 'true')
        tab.tabIndex = 0
        host.querySelectorAll('.tabpane').forEach((pane) => pane.classList.remove('show'))
        const pane = host.querySelector(`[id="${tab.getAttribute('data-tab')}"]`)
        if (pane) pane.classList.add('show')
        return
      }

      const ba = target.closest('.ba button')
      if (ba) {
        const list = ba.parentNode
        const host = list.parentNode
        list.querySelectorAll('button').forEach((item) => {
          item.classList.remove('active')
          item.setAttribute('aria-selected', 'false')
          item.tabIndex = -1
        })
        ba.classList.add('active')
        ba.setAttribute('aria-selected', 'true')
        ba.tabIndex = 0
        host.querySelectorAll('.bapane').forEach((pane) => pane.classList.remove('show'))
        const pane = host.querySelector(`[id="${ba.getAttribute('data-pane')}"]`)
        if (pane) pane.classList.add('show')
      }
    }

    const onInput = (event) => {
      const input = event.target
      if (!(input instanceof HTMLInputElement) || !input.classList.contains('search')) return
      const table = input.parentNode.querySelector(`[id="${input.getAttribute('data-for')}"]`)
      if (!table) return
      const term = input.value.toLowerCase()
      table.querySelectorAll('tbody tr').forEach((row) => {
        row.style.display = row.textContent.toLowerCase().includes(term) ? '' : 'none'
      })
    }

    root.addEventListener('click', onClick)
    root.addEventListener('input', onInput)
    return () => {
      root.removeEventListener('click', onClick)
      root.removeEventListener('input', onInput)
    }
  }, [slug, onSectionChange, onOpenCase])

  return <div className="stage viewer" id="stage" aria-live="polite" ref={rootRef} />
}
