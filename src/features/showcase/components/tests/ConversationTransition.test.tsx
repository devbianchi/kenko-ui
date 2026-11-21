import { act, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { ConversationTransition } from '../ConversationTransition'
import type { SelectedConversation } from '../../useShowcase'

afterEach(() => vi.useRealTimers())

function conversation(id: string): SelectedConversation {
  return { id, status: 'active', state: null, pending: null, sending: false, notice: null, outgoing: null, arriving: [],
    transcript: [{ key: id, author: 'bot', text: `Conversa ${id}`, at: '2026-11-21T12:00:00-03:00' }] }
}
const actions = () => ({ onSend: vi.fn(), onRetry: vi.fn(), onRefresh: vi.fn(), onStartNew: vi.fn() })

it('conserva a conversa durante saída, bloqueia ações e abre o destino no final sem reanimar histórico', () => {
  vi.useFakeTimers()
  const props = actions()
  const view = render(<ConversationTransition selected={conversation('one')} {...props} />)
  const panel = screen.getByRole('region', { name: 'Chat da conversa' })
  Object.defineProperty(panel, 'scrollHeight', { configurable: true, value: 1200 })
  panel.scrollTop = 200
  view.rerender(<ConversationTransition selected={conversation('two')} {...props} />)
  expect(panel.parentElement).toHaveAttribute('inert')
  act(() => vi.advanceTimersByTime(149))
  expect(screen.getByText('Conversa one')).toBeInTheDocument()
  expect(screen.queryByText('Conversa two')).not.toBeInTheDocument()
  act(() => vi.advanceTimersByTime(1))
  expect(screen.getByText('Conversa two')).toBeInTheDocument()
  expect(screen.queryByText('Conversa one')).not.toBeInTheDocument()
  expect(panel.scrollTop).toBe(1200)
  expect(screen.getByRole('article')).not.toHaveClass('motion-safe:animate-chat-message')
  act(() => vi.advanceTimersByTime(220))
  expect(panel.parentElement).not.toHaveAttribute('inert')
})

it('atualiza o mesmo id imediatamente e troca rapidamente apenas para o último destino', () => {
  vi.useFakeTimers()
  const props = actions()
  const first = conversation('one')
  const view = render(<ConversationTransition selected={first} {...props} />)
  view.rerender(<ConversationTransition selected={{ ...first, transcript: [{ ...first.transcript[0], text: 'Atualizada' }] }} {...props} />)
  expect(screen.getByText('Atualizada')).toBeInTheDocument()
  expect(screen.getByRole('region').parentElement).not.toHaveAttribute('inert')
  view.rerender(<ConversationTransition selected={conversation('two')} {...props} />)
  act(() => vi.advanceTimersByTime(75))
  view.rerender(<ConversationTransition selected={conversation('three')} {...props} />)
  act(() => vi.advanceTimersByTime(150))
  expect(screen.getByText('Conversa three')).toBeInTheDocument()
  expect(screen.queryByText('Conversa two')).not.toBeInTheDocument()
  view.unmount()
  expect(vi.getTimerCount()).toBe(0)
})

it('não atrasa a primeira conversa e respeita movimento reduzido nas trocas', () => {
  vi.useFakeTimers()
  vi.stubGlobal('matchMedia', () => ({ matches: true }))
  const props = actions()
  const view = render(<ConversationTransition selected={null} {...props} />)
  view.rerender(<ConversationTransition selected={conversation('one')} {...props} />)
  expect(screen.getByText('Conversa one')).toBeInTheDocument()
  expect(screen.getByRole('region').parentElement).not.toHaveAttribute('inert')
  view.rerender(<ConversationTransition selected={conversation('two')} {...props} />)
  act(() => vi.advanceTimersByTime(0))
  expect(screen.getByText('Conversa two')).toBeInTheDocument()
  expect(screen.getByRole('region').parentElement).not.toHaveAttribute('inert')
})
