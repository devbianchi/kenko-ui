import type { ReactNode } from 'react'
import { ArrowUturnLeftIcon } from '@heroicons/react/24/outline'

export function ChoiceButton({ children, onClick, disabled }: { children: ReactNode; onClick: () => void; disabled: boolean }) {
  return (
    <button type="button" onClick={onClick} disabled={disabled} className="flex min-w-0 w-full items-center gap-2 rounded-2xl bg-background px-3 py-3 text-left font-heading text-[0.95em] font-semibold shadow-card transition-[scale,box-shadow] duration-150 hover:scale-[1.01] hover:shadow-card-hover active:scale-100 disabled:cursor-not-allowed disabled:opacity-60 motion-safe:animate-chat-option motion-reduce:transition-none">
      <ArrowUturnLeftIcon className="size-[1em] shrink-0" aria-hidden="true" />
      <span className="min-w-0 [overflow-wrap:anywhere] underline decoration-primary decoration-dotted decoration-2 underline-offset-4">{children}</span>
    </button>
  )
}
