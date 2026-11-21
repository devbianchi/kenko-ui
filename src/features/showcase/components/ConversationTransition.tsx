import type { ComponentProps } from 'react'
import { FadeTransition } from '../../../shared/components/FadeTransition'
import { ConversationPanel } from './ConversationPanel'

export function ConversationTransition({ selected, ...actions }: ComponentProps<typeof ConversationPanel>) {
  if (!selected) return <ConversationPanel selected={null} {...actions} />

  return (
    <FadeTransition value={selected} transitionKey={selected.id} className="grid min-h-0 min-w-0">
      {displayed => <ConversationPanel selected={displayed} {...actions} />}
    </FadeTransition>
  )
}
