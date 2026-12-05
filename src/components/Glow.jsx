import { useEffect, useRef } from 'react'
import { prefersReducedMotion } from '../lib/scroll.js'

export default function Glow() {
  const ref = useRef(null)

  useEffect(() => {
    if (prefersReducedMotion()) return undefined
    const move = (event) => {
      if (!ref.current) return
      ref.current.style.left = `${event.clientX}px`
      ref.current.style.top = `${event.clientY}px`
    }
    window.addEventListener('pointermove', move, { passive: true })
    return () => window.removeEventListener('pointermove', move)
  }, [])

  return <div className="glow" ref={ref} />
}
