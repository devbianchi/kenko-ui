import { ChatBubbleLeftIcon } from '@heroicons/react/24/outline'
import { useEffect, useLayoutEffect, useRef } from 'react'
import { formatTime } from '../format'
import type { Input } from '../types'
import type { useShowcase } from '../useShowcase'
import { ViewControls } from './views/ViewControls'
import { ChoiceButton } from './views/ChoiceButton'
import { TypingIndicator } from './TypingIndicator'

type Selected = NonNullable<ReturnType<typeof useShowcase>['selected']>

type ConversationPanelProps = {
  selected: Selected | null
  onSend: (id: string, input: Input, label: string) => void
  onRetry: (id: string) => void
  onRefresh: (id: string) => void
  onStartNew: () => void
}

const endedTexts = {
  closed: 'Atendimento encerrado.',
  abandoned: 'Esta conversa ficou inativa por mais de uma hora e não pode continuar.',
  unavailable: 'Esta conversa não existe mais na API. A demonstração pode ter sido recarregada.',
} as const

function Empty() {
  return (
    <div className="flex flex-col items-center gap-3 p-6 text-center text-text-muted motion-safe:animate-pop-in" role="status">
      <ChatBubbleLeftIcon className="size-10" aria-hidden="true" />
      <p>Inicie uma nova conversa para começar o atendimento.</p>
    </div>
  )
}

export function ConversationPanel({ selected, onSend, onRetry, onRefresh, onStartNew }: ConversationPanelProps) {
  const panelRef = useRef<HTMLElement>(null)
  const previousId = useRef<string | undefined>(undefined)
  const followLatest = useRef(true)
  const selectedId = selected?.id
  const latestKey = selected?.transcript.at(-1)?.key
  const outgoingKey = selected?.outgoing?.key
  const isSending = selected?.sending
  const view = selected?.state?.view
  const currentNotice = selected?.notice

  useEffect(() => {
    // On mobile the document scrolls; the panel itself grows with its messages.
    const trackDocumentScroll = () => {
      const panel = panelRef.current
      if (!panel || panel.scrollHeight > panel.clientHeight) return
      const latest = panel.querySelector('ol')?.lastElementChild
      if (!latest) return
      const { bottom } = latest.getBoundingClientRect()
      followLatest.current = bottom >= 0 && bottom <= window.innerHeight + 40
    }
    window.addEventListener('scroll', trackDocumentScroll, { passive: true })
    return () => window.removeEventListener('scroll', trackDocumentScroll)
  }, [])

  useLayoutEffect(() => {
    const panel = panelRef.current
    if (!panel) return
    const opening = previousId.current !== selectedId
    previousId.current = selectedId
    if (opening || followLatest.current) {
      if (panel.scrollHeight > panel.clientHeight) {
        panel.scrollTop = panel.scrollHeight
      } else {
        const latest = panel.querySelector('ol')?.lastElementChild ?? panel.lastElementChild
        latest?.scrollIntoView?.({ block: 'end', behavior: 'instant' })
      }
      followLatest.current = true
    }
  }, [selectedId, latestKey, outgoingKey, isSending, view, currentNotice])

  if (selected === null) {
    return <section aria-label="Chat da conversa" className="flex min-h-[28rem] items-center justify-center rounded-2xl border border-border bg-chat-panel p-4 shadow-card sm:p-6"><Empty /></section>
  }

  const { id, state, transcript, sending, notice, pending, outgoing, arriving } = selected
  const entries = outgoing && !transcript.some(entry => entry.key === outgoing.key) ? [...transcript, outgoing] : transcript
  const ended = selected.status === 'active' && state?.view.type !== 'closed' ? null : selected.status === 'active' ? 'closed' : selected.status
  // Com uma ação de resultado incerto, nada novo é enviado até reenviar ou atualizar o estado.
  const blocked = sending || pending !== null
  const send = (input: Input, label: string) => onSend(id, input, label)
  const fieldErrors = notice && notice.kind !== 'uncertain' ? notice.fields : undefined
  const inlineErrors = state?.view.type === 'patient_form' && fieldErrors
    && Object.keys(fieldErrors).length > 0
    && Object.keys(fieldErrors).every(field => field === 'patient.name' || field === 'patient.birthDate')

  return (
    <section ref={panelRef} aria-label="Chat da conversa" onScroll={event => {
      const panel = event.currentTarget
      followLatest.current = panel.scrollHeight - panel.clientHeight - panel.scrollTop <= 40
    }} className="min-h-[28rem] min-w-0 overflow-y-auto rounded-2xl border border-border bg-chat-panel p-4 shadow-card sm:p-6">
      <div key={id} className="flex min-w-0 w-full flex-col gap-2 pb-4 [overflow-wrap:anywhere]">
        <ol aria-label="Mensagens" className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-2">
          {entries.map(entry => (
            <li key={entry.key} className={entry.author === 'user' ? 'min-w-0 max-w-[85%] justify-self-end' : 'min-w-0 w-full max-w-chat-message'}>
              <article aria-label={entry.author === 'bot' ? 'Mensagem do Kenko BOT' : 'Sua mensagem'}
                className={`rounded-2xl shadow-card ${arriving.includes(entry.key) ? 'motion-safe:animate-chat-message' : ''} ${entry.author === 'bot' ? 'bg-background p-4' : 'bg-brand px-3 py-2.5 text-foreground'}`}>
                {entry.author === 'bot' && <p className="mb-1 font-brand text-sm font-normal text-text-muted">KENKO</p>}
                <div className="flex items-end justify-between gap-3 text-[0.95em] leading-[1.35]">
                  <p className="min-w-0 whitespace-pre-line [overflow-wrap:anywhere]">{entry.text}</p>
                  <time dateTime={entry.at} className="shrink-0 text-label opacity-80">{formatTime(entry.at)}</time>
                </div>
              </article>
            </li>
          ))}
          {sending && <li className="min-w-0 w-full max-w-chat-message"><TypingIndicator /></li>}
        </ol>

        {notice && notice.kind !== 'uncertain' && !inlineErrors && (
          <div role={notice.kind === 'info' ? 'status' : 'alert'} className="rounded-2xl bg-background p-3 shadow-card">
            <p>{notice.text}</p>
          </div>
        )}

        {ended && !sending ? (
          <div className="rounded-2xl bg-background p-3 text-center shadow-card">
            <p>{endedTexts[ended]}</p>
            <button type="button" onClick={onStartNew} className="mt-2 rounded-xl bg-foreground px-3 py-1.5 text-label font-semibold text-background transition-opacity duration-150 hover:opacity-90 motion-reduce:transition-none">Iniciar novo atendimento</button>
          </div>
        ) : state && (
          <div hidden={sending} className={`min-w-0 w-full max-w-chat-message flex-col gap-2 ${sending ? 'hidden' : 'flex'}`}>
            <ViewControls view={state.view} animate={arriving.length > 0} disabled={blocked} fieldErrors={fieldErrors} onSend={send} />
            {state.availableActions.includes('exit') && (
              <ChoiceButton disabled={blocked} onClick={() => send({ type: 'exit' }, 'Sair')}>Sair</ChoiceButton>
            )}
          </div>
        )}
        {notice?.kind === 'uncertain' && (
          <div role="alert" className="mt-1 min-w-0 w-full max-w-chat-message text-[0.95em]">
            <p>{notice.text}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <button type="button" disabled={sending} onClick={() => onRetry(id)} className="rounded-xl bg-foreground px-3 py-1.5 text-label font-semibold text-background disabled:opacity-60">Reenviar</button>
              <button type="button" disabled={sending} onClick={() => onRefresh(id)} className="rounded-xl border border-border px-3 py-1.5 text-label font-semibold disabled:opacity-60">Atualizar estado</button>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
