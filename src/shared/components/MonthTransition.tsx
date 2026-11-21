import type { ReactNode } from 'react'
import { FadeTransition } from './FadeTransition'

export function MonthTransition({ value, children, className = '' }: {
  value: string
  children: (displayedValue: string, transitioning: boolean) => ReactNode
  className?: string
}) {
  return <FadeTransition value={value} transitionKey={value} className={className}>{children}</FadeTransition>
}
