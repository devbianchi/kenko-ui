import { MoonIcon, SunIcon } from '@heroicons/react/24/outline'
import { useLayoutEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'

const preferenceKey = 'kenko-theme'

export function ThemeToggle() {
  const [dark, setDark] = useState(() => {
    try {
      return localStorage.getItem(preferenceKey) === 'dark'
    } catch {
      return false
    }
  })
  const targetTheme = useRef(dark)
  const transition = useRef<ViewTransition | null>(null)

  useLayoutEffect(() => () => transition.current?.skipTransition(), [])

  useLayoutEffect(() => {
    const root = document.documentElement
    root.dataset.theme = dark ? 'dark' : 'light'
    const chrome = document.querySelector('meta[name="theme-color"]')
    chrome?.setAttribute('content', getComputedStyle(root).getPropertyValue('--color-background').trim())
  }, [dark])

  function toggleTheme() {
    const next = !targetTheme.current
    targetTheme.current = next
    transition.current?.skipTransition()
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (typeof document.startViewTransition === 'function' && !reduced) {
      transition.current = document.startViewTransition(() => {
        // React must commit the requested theme before the browser captures the new document.
        flushSync(() => setDark(targetTheme.current))
      })
      // A newer theme choice can intentionally skip an earlier capture.
      void transition.current.ready.catch(() => {})
    } else {
      transition.current = null
      setDark(next)
    }
    try {
      localStorage.setItem(preferenceKey, next ? 'dark' : 'light')
    } catch {
      // O tema continua disponível na sessão quando o navegador bloqueia o storage.
    }
  }

  const Icon = dark ? SunIcon : MoonIcon
  const label = dark ? 'Ativar modo claro' : 'Ativar modo escuro'
  return (
    <button type="button" aria-label={label} title={label} onClick={toggleTheme}
      className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-full bg-theme-button text-theme-icon motion-safe:transition-[scale,opacity] motion-safe:duration-150 hover:opacity-90 motion-safe:hover:scale-102 motion-safe:active:scale-95">
      <Icon aria-hidden="true" className="size-6" />
    </button>
  )
}
