import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { ConversationPanel } from '../ConversationPanel'
import type { useShowcase } from '../../useShowcase'

type Selected = NonNullable<ReturnType<typeof useShowcase>['selected']>
const originalScrollIntoView = Object.getOwnPropertyDescriptor(Element.prototype, 'scrollIntoView')

afterEach(() => {
  if (originalScrollIntoView) Object.defineProperty(Element.prototype, 'scrollIntoView', originalScrollIntoView)
  else Reflect.deleteProperty(Element.prototype, 'scrollIntoView')
})

const selected: Selected = {
  id: 'one', status: 'active', sending: false, pending: null, notice: null, outgoing: null, arriving: [],
  transcript: [
    { key: 'bot', author: 'bot', text: 'Escolha uma opção', at: '2026-11-21T12:00:00-03:00' },
    { key: 'user', author: 'user', text: 'TextoLongo'.repeat(40), at: '2026-11-21T12:01:00-03:00' },
  ],
  state: { conversation: { id: 'one', effectiveStatus: 'active', revision: 1, step: 'menu', attemptId: null },
    view: { type: 'options', options: [{ id: 'schedule', label: 'Agendar uma consulta' }] }, availableActions: ['exit'] },
}

it('preserva transcrição longa e oferece Sair junto às respostas, bloqueado durante envio', () => {
  const onSend = vi.fn()
  const props = { onSend, onRetry: vi.fn(), onRefresh: vi.fn(), onStartNew: vi.fn() }
  const view = render(<ConversationPanel selected={selected} {...props} />)
  expect(screen.getByRole('article', { name: 'Sua mensagem' })).toHaveTextContent('TextoLongo'.repeat(40))
  expect(screen.getByRole('article', { name: 'Mensagem do Kenko BOT' })).toHaveTextContent('Escolha uma opção')
  expect(screen.getByRole('button', { name: 'Sair' }).parentElement).toBe(screen.getByRole('button', { name: 'Agendar uma consulta' }).parentElement)
  view.rerender(<ConversationPanel selected={{ ...selected, sending: true }} {...props} />)
  expect(screen.queryByRole('button', { name: 'Sair' })).not.toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Sair', hidden: true })).toBeDisabled()
  expect(screen.getByRole('button', { name: 'Sair', hidden: true })).not.toBeVisible()
  expect(screen.getByRole('status', { name: 'Kenko BOT está digitando' })).toBeVisible()
  expect(onSend).not.toHaveBeenCalled()
})

it('mantém as mensagens do bot montadas em rerenders e coloca digitação depois da entrada provisória', () => {
  const props = { onSend: vi.fn(), onRetry: vi.fn(), onRefresh: vi.fn(), onStartNew: vi.fn() }
  const view = render(<ConversationPanel selected={selected} {...props} />)
  const bot = screen.getByRole('article', { name: 'Mensagem do Kenko BOT' })
  view.rerender(<ConversationPanel selected={{ ...selected, sending: true,
    outgoing: { key: 'pending', author: 'user', text: 'Agendar agora', at: '2026-11-21T12:02:00-03:00' },
  }} {...props} />)
  expect(screen.getByRole('article', { name: 'Mensagem do Kenko BOT' })).toBe(bot)
  const list = screen.getByRole('list', { name: 'Mensagens' })
  expect(list.children[list.children.length - 2]).toHaveTextContent('Agendar agora')
  expect(list.lastElementChild).toContainElement(screen.getByRole('status', { name: 'Kenko BOT está digitando' }))
})

it('compartilha a animação entre autores somente nas entradas recém-chegadas', () => {
  const props = { onSend: vi.fn(), onRetry: vi.fn(), onRefresh: vi.fn(), onStartNew: vi.fn() }
  const view = render(<ConversationPanel selected={{ ...selected, arriving: ['bot', 'user'] }} {...props} />)
  const user = screen.getByRole('article', { name: 'Sua mensagem' })
  const bot = screen.getByRole('article', { name: 'Mensagem do Kenko BOT' })
  expect(user).toHaveClass('motion-safe:animate-chat-message')
  expect(bot).toHaveClass('motion-safe:animate-chat-message')
  view.rerender(<ConversationPanel selected={selected} {...props} />)
  expect(screen.getByRole('article', { name: 'Sua mensagem' })).toBe(user)
  expect(user).not.toHaveClass('motion-safe:animate-chat-message')
  expect(bot).not.toHaveClass('motion-safe:animate-chat-message')
})

it('abre no final e acompanha mensagens apenas quando a leitura já está próxima do final', () => {
  const props = { onSend: vi.fn(), onRetry: vi.fn(), onRefresh: vi.fn(), onStartNew: vi.fn() }
  const view = render(<ConversationPanel selected={selected} {...props} />)
  const panel = screen.getByRole('region', { name: 'Chat da conversa' })
  Object.defineProperty(panel, 'scrollHeight', { configurable: true, value: 1200 })
  Object.defineProperty(panel, 'clientHeight', { configurable: true, value: 400 })
  const second = { ...selected, id: 'two' }
  view.rerender(<ConversationPanel selected={second} {...props} />)
  expect(panel.scrollTop).toBe(1200)
  panel.scrollTop = 200
  fireEvent.scroll(panel)
  const next = { ...second, transcript: [...second.transcript, { key: 'new', author: 'bot' as const, text: 'Nova mensagem', at: '2026-11-21T12:03:00-03:00' }] }
  view.rerender(<ConversationPanel selected={next} {...props} />)
  expect(panel.scrollTop).toBe(200)
  panel.scrollTop = 800
  fireEvent.scroll(panel)
  Object.defineProperty(panel, 'scrollHeight', { configurable: true, value: 1400 })
  view.rerender(<ConversationPanel selected={{ ...next, transcript: [...next.transcript, { ...next.transcript[0], key: 'later' }] }} {...props} />)
  expect(panel.scrollTop).toBe(1400)
})

it('rola o documento ao abrir e acompanha apenas quem está na mensagem recente quando o painel não tem overflow', () => {
  const scrollIntoView = vi.fn()
  Object.defineProperty(Element.prototype, 'scrollIntoView', { configurable: true, value: scrollIntoView })
  const bounds = vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 1600, 200, 100))
  const props = { onSend: vi.fn(), onRetry: vi.fn(), onRefresh: vi.fn(), onStartNew: vi.fn() }
  const view = render(<ConversationPanel selected={selected} {...props} />)
  expect(scrollIntoView).toHaveBeenCalledExactlyOnceWith({ block: 'end', behavior: 'instant' })
  expect(scrollIntoView.mock.instances[0]).toHaveTextContent('TextoLongo')

  fireEvent.scroll(window)
  const next = { ...selected, transcript: [...selected.transcript,
    { key: 'new', author: 'bot' as const, text: 'Mensagem nova', at: '2026-11-21T12:03:00-03:00' },
  ] }
  view.rerender(<ConversationPanel selected={next} {...props} />)
  expect(scrollIntoView).toHaveBeenCalledTimes(1)

  bounds.mockReturnValue(new DOMRect(0, 100, 200, 100))
  fireEvent.scroll(window)
  view.rerender(<ConversationPanel selected={{ ...next, transcript: [...next.transcript,
    { ...next.transcript.at(-1)!, key: 'later', text: 'Última mensagem' },
  ] }} {...props} />)
  expect(scrollIntoView).toHaveBeenCalledTimes(2)
  expect(scrollIntoView.mock.instances[1]).toHaveTextContent('Última mensagem')

  bounds.mockReturnValue(new DOMRect(0, 1600, 200, 100))
  fireEvent.scroll(window)
  view.rerender(<ConversationPanel selected={{ ...selected, id: 'two' }} {...props} />)
  expect(scrollIntoView).toHaveBeenCalledTimes(3)
  view.unmount()
  const measurements = bounds.mock.calls.length
  fireEvent.scroll(window)
  expect(bounds).toHaveBeenCalledTimes(measurements)
})

it('mantém aviso geral visível quando o formulário não trata o campo da resposta', () => {
  const props = { onSend: vi.fn(), onRetry: vi.fn(), onRefresh: vi.fn(), onStartNew: vi.fn() }
  render(<ConversationPanel selected={{ ...selected,
    notice: { kind: 'error', text: 'Falha geral de validação', fields: { unknown: 'Campo não tratado' } },
    state: { ...selected.state, conversation: { id: 'one', effectiveStatus: 'active', revision: 1, step: 'patient', attemptId: null },
      view: { type: 'patient_form', fields: [], selectedSlot: null }, availableActions: ['exit'] },
  }} {...props} />)
  expect(screen.getByRole('alert')).toHaveTextContent('Falha geral de validação')
})

it('centraliza o encerramento e preserva a ação de iniciar outro atendimento', () => {
  const onStartNew = vi.fn()
  render(<ConversationPanel selected={{ ...selected, status: 'closed' }}
    onSend={vi.fn()} onRetry={vi.fn()} onRefresh={vi.fn()} onStartNew={onStartNew} />)
  expect(screen.getByText('Atendimento encerrado.')).toBeVisible()
  fireEvent.click(screen.getByRole('button', { name: 'Iniciar novo atendimento' }))
  expect(onStartNew).toHaveBeenCalledOnce()
})

it('mostra aviso incerto após as opções e preserva recuperação e bloqueio durante envio', () => {
  const props = { onSend: vi.fn(), onRetry: vi.fn(), onRefresh: vi.fn(), onStartNew: vi.fn() }
  const uncertain = { ...selected, notice: { kind: 'uncertain' as const, text: 'Não foi possível confirmar se a ação foi concluída.' } }
  const view = render(<ConversationPanel selected={uncertain} {...props} />)
  const alert = screen.getByRole('alert')
  expect(screen.getByRole('button', { name: 'Sair' }).compareDocumentPosition(alert) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  expect(screen.getByRole('button', { name: 'Agendar uma consulta' }).compareDocumentPosition(alert) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  expect(alert).toHaveTextContent('Não foi possível confirmar se a ação foi concluída.')
  fireEvent.click(screen.getByRole('button', { name: 'Reenviar' }))
  expect(props.onRetry).toHaveBeenCalledExactlyOnceWith('one')
  fireEvent.click(screen.getByRole('button', { name: 'Atualizar estado' }))
  expect(props.onRefresh).toHaveBeenCalledExactlyOnceWith('one')
  expect(props.onSend).not.toHaveBeenCalled()
  view.rerender(<ConversationPanel selected={{ ...uncertain, sending: true }} {...props} />)
  expect(screen.getByRole('button', { name: 'Reenviar' })).toBeDisabled()
  expect(screen.getByRole('button', { name: 'Atualizar estado' })).toBeDisabled()
})
