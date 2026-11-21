import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'
import { ConversationList } from '../ConversationList'
import type { ConversationItem } from '../../useShowcase'

const items: ConversationItem[] = [
  { id: 'one', status: 'active', elapsed: 'agora' },
  { id: 'two', status: 'closed', elapsed: '4m' },
]

it('abre apenas uma ação de ocultar, permite fechar e devolve o foco com Escape', async () => {
  const user = userEvent.setup()
  const onSelect = vi.fn()
  const onHide = vi.fn()
  render(<ConversationList items={items} selectedId="one" onSelect={onSelect} onHide={onHide} />)
  const first = screen.getByRole('button', { name: 'Opções da conversa one' })
  const second = screen.getByRole('button', { name: 'Opções da conversa two' })
  await user.click(first)
  expect(first).toHaveAttribute('aria-expanded', 'true')
  await user.click(second)
  expect(first).toHaveAttribute('aria-expanded', 'false')
  expect(second).toHaveAttribute('aria-expanded', 'true')
  expect(screen.getAllByRole('menuitem')).toHaveLength(1)
  await user.click(second)
  expect(screen.queryByRole('menuitem')).not.toBeInTheDocument()
  await user.click(first)
  await user.tab()
  await user.keyboard('{Escape}')
  expect(screen.queryByRole('menuitem')).not.toBeInTheDocument()
  expect(first).toHaveFocus()
  expect(onSelect).not.toHaveBeenCalled()
  expect(onHide).not.toHaveBeenCalled()
})

it('ocultar envia somente o id expandido, fecha o menu e preserva a seleção', async () => {
  const user = userEvent.setup()
  const onHide = vi.fn()
  const onSelect = vi.fn()
  render(<ConversationList items={items} selectedId="one" onSelect={onSelect} onHide={onHide} />)
  await user.click(screen.getByRole('button', { name: 'Opções da conversa two' }))
  await user.click(screen.getByRole('menuitem', { name: 'Ocultar conversa' }))
  expect(onHide).toHaveBeenCalledExactlyOnceWith('two')
  expect(onSelect).not.toHaveBeenCalled()
  expect(screen.queryByRole('menu')).not.toBeInTheDocument()
  expect(screen.getByRole('button', { name: /Kenko BOT agora/ })).toHaveAttribute('aria-current', 'true')
})

it('agrupa o tempo e status abaixo do nome em vez de disputar a primeira linha', () => {
  render(<ConversationList items={items} selectedId="one" onSelect={vi.fn()} onHide={vi.fn()} />)
  const closed = screen.getByRole('button', { name: /Kenko BOT Encerrada 4m/ })
  const name = within(closed).getByText('Kenko BOT')
  const elapsed = within(closed).getByText('4m')
  const status = within(closed).getByText('Encerrada')
  expect(elapsed.parentElement).toBe(status.parentElement)
  expect(name.nextElementSibling).toBe(elapsed.parentElement)
  expect(status.nextElementSibling).toBe(elapsed)
})
