import { createContext, useCallback, useContext, useEffect, useState } from 'react'

const PreferencesContext = createContext(null)

function readPref(key, fallback) {
  try {
    return window.localStorage ? window.localStorage.getItem(key) : fallback
  } catch {
    return fallback
  }
}

function writePref(key, value) {
  try {
    if (window.localStorage) window.localStorage.setItem(key, value)
  } catch {
    /* storage can be unavailable in private modes */
  }
}

export function PreferencesProvider({ children }) {
  const [light, setLight] = useState(() => readPref('sp-theme') === 'light')
  const [evidence, setEvidence] = useState(() => readPref('sp-ev') !== 'off')

  useEffect(() => {
    document.body.classList.toggle('light', light)
    writePref('sp-theme', light ? 'light' : 'dark')
  }, [light])

  useEffect(() => {
    document.body.classList.toggle('no-evidence', !evidence)
    writePref('sp-ev', evidence ? 'on' : 'off')
  }, [evidence])

  const toggleTheme = useCallback(() => setLight((value) => !value), [])
  const toggleEvidence = useCallback(() => setEvidence((value) => !value), [])

  return (
    <PreferencesContext.Provider value={{ light, evidence, toggleTheme, toggleEvidence }}>
      {children}
    </PreferencesContext.Provider>
  )
}

export function usePreferences() {
  const context = useContext(PreferencesContext)
  if (!context) throw new Error('usePreferences must be used inside PreferencesProvider')
  return context
}
