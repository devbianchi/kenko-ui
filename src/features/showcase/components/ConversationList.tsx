import { ChatBubbleLeftIcon, EllipsisHorizontalIcon, EyeSlashIcon } from '@heroicons/react/24/outline'
import type { ConversationItem } from '../useShowcase'
import { useState } from 'react'

const statusLabels = { active: null, closed: 'Encerrada', abandoned: 'Abandonada', unavailable: 'Indisponível' } as const

type ConversationListProps = {
  items: readonly ConversationItem[]
  selectedId: string | null
  onSelect: (id: string) => void
  onHide: (id: string) => void
}

export function ConversationList({ items, selectedId, onSelect, onHide }: ConversationListProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null)
  return (
    <aside aria-label="Conversas" className="flex min-w-0 h-[min(35vh,24rem)] min-h-0 flex-col rounded-2xl border border-border bg-background p-3 shadow-card sm:h-full sm:p-4">
      <h2 className="mb-3 flex items-center gap-2 px-1 font-heading text-section font-semibold"><ChatBubbleLeftIcon className="size-6" aria-hidden="true" /> Conversas</h2>
      <ul className="grid min-w-0 min-h-0 grid-cols-[minmax(0,1fr)] flex-1 content-start gap-2 overflow-y-auto overscroll-contain p-1">
        {items.map(item => {
          const status = statusLabels[item.status]
          return (
            <li key={item.id} className={`group relative min-w-0 rounded-xl shadow-card transition-[scale,box-shadow] duration-150 hover:shadow-card-hover motion-reduce:transition-none ${selectedId === item.id ? 'bg-chat-panel' : 'bg-background'}`}>
              <div className="flex min-w-0 items-center">
              <button type="button" onClick={() => onSelect(item.id)} aria-current={selectedId === item.id ? 'true' : undefined} className="flex min-h-9 min-w-0 flex-1 items-center gap-2 rounded-xl px-1.5 py-1 text-left hover:bg-chat-panel">
                <span aria-hidden="true" className="grid size-7 shrink-0 place-items-center rounded-full bg-bot-avatar font-brand text-lg font-normal text-avatar-ink">K</span>
                <span className="min-w-0 flex-1 font-heading text-[0.9em] font-semibold"><span className="block whitespace-nowrap">Kenko BOT</span>
                  <span className="flex min-w-0 items-baseline gap-x-1 text-label font-normal text-text-muted">
                    {status && <span className="min-w-0 truncate">{status}</span>}
                    {item.elapsed && <span className="shrink-0">{item.elapsed}</span>}
                  </span>
                </span>
              </button>
              <button type="button" aria-label={`Opções da conversa ${item.id}`} aria-expanded={expandedId === item.id} aria-controls={`conversation-menu-${item.id}`} onClick={() => setExpandedId(current => current === item.id ? null : item.id)} className="mr-1 grid size-7 shrink-0 place-items-center rounded-full text-text-muted hover:bg-border"><EllipsisHorizontalIcon className="size-4" aria-hidden="true" /></button>
              </div>
              {expandedId === item.id && <div id={`conversation-menu-${item.id}`} role="menu" className="m-1 min-w-0 rounded-xl border border-border bg-background p-1 shadow-card motion-safe:animate-pop-in" onKeyDown={event => {
                if (event.key === 'Escape') {
                  setExpandedId(null)
                  event.currentTarget.previousElementSibling?.querySelector<HTMLButtonElement>('button[aria-expanded]')?.focus()
                }
              }}>
                  <button role="menuitem" type="button" onClick={() => { setExpandedId(null); onHide(item.id) }} className="flex w-full min-w-0 items-center gap-2 rounded-lg px-2 py-2 text-left text-label transition-colors hover:bg-chat-panel motion-reduce:transition-none"><EyeSlashIcon className="size-4 shrink-0" aria-hidden="true" /> Ocultar conversa</button>
                </div>
              }
            </li>
          )
        })}
      </ul>
    </aside>
  )
}
