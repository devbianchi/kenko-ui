import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'

const TransitionContext = createContext(false)

export function useTransitioning() {
  return useContext(TransitionContext)
}

/** Keeps the outgoing snapshot until fade-out finishes. Only a changed key starts a transition. */
export function FadeTransition<T>({ value, transitionKey, children, className = '' }: {
  value: T
  transitionKey: string
  children: (displayed: T, transitioning: boolean) => ReactNode
  className?: string
}) {
  const [displayed, setDisplayed] = useState({ key: transitionKey, value })
  const [phase, setPhase] = useState<'idle' | 'exit' | 'enter'>('idle')
  const latest = useRef({ key: transitionKey, value })

  useLayoutEffect(() => {
    latest.current = { key: transitionKey, value }
    if (transitionKey === displayed.key && value !== displayed.value) {
      setDisplayed({ key: transitionKey, value })
    }
  }, [transitionKey, value, displayed.key, displayed.value])

  useEffect(() => {
    if (transitionKey === displayed.key) {
      setPhase('idle')
      return
    }
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    setPhase(reduced ? 'idle' : 'exit')
    let entryTimer: number | undefined
    let finishTimer: number | undefined
    const exitTimer = window.setTimeout(() => {
      setDisplayed(latest.current)
      if (reduced) return
      entryTimer = window.setTimeout(() => {
        setPhase('enter')
        finishTimer = window.setTimeout(() => setPhase('idle'), 200)
      }, 20)
    }, reduced ? 0 : 150)
    return () => {
      window.clearTimeout(exitTimer)
      window.clearTimeout(entryTimer)
      window.clearTimeout(finishTimer)
    }
    // Content updates refresh the snapshot without restarting the animation.
  }, [transitionKey])

  const transitioning = transitionKey !== displayed.key || phase !== 'idle'
  return <div inert={transitioning ? true : undefined}
    className={`transition-opacity ease-out motion-reduce:transition-none ${phase === 'exit' ? 'opacity-0 duration-150' : 'opacity-100 duration-200'} ${className}`}>
    <TransitionContext.Provider value={transitioning}>
      {children(transitionKey === displayed.key ? value : displayed.value, transitioning)}
    </TransitionContext.Provider>
  </div>
}
