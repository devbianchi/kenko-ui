import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it, vi } from 'vitest'
import { ThemeToggle } from '../ThemeToggle'

const originalTransition = Object.getOwnPropertyDescriptor(document, 'startViewTransition')

afterEach(() => {
  if (originalTransition) Object.defineProperty(document, 'startViewTransition', originalTransition)
  else Reflect.deleteProperty(document, 'startViewTransition')
  delete document.documentElement.dataset.theme
})

function transitionMock(runImmediately = true) {
  const updates: (() => void)[] = []
  const skip = vi.fn()
  const start = vi.fn((update: () => void) => {
    updates.push(update)
    if (runImmediately) update()
    return { skipTransition: skip, ready: Promise.resolve() }
  })
  Object.defineProperty(document, 'startViewTransition', { configurable: true, value: start })
  return { start, updates, skip }
}

it('troca a página inteira pela transição nativa e persiste o tema escolhido', async () => {
  const user = userEvent.setup()
  const { start } = transitionMock()
  render(<ThemeToggle />)
  expect(start).not.toHaveBeenCalled()
  await user.click(screen.getByRole('button', { name: 'Ativar modo escuro' }))
  expect(start).toHaveBeenCalledTimes(1)
  expect(document.documentElement.dataset.theme).toBe('dark')
  expect(localStorage.getItem('kenko-theme')).toBe('dark')
  await user.click(screen.getByRole('button', { name: 'Ativar modo claro' }))
  expect(document.documentElement.dataset.theme).toBe('light')
  expect(localStorage.getItem('kenko-theme')).toBe('light')
})

it('cliques rápidos conservam a última escolha mesmo antes da captura do navegador', async () => {
  const user = userEvent.setup()
  const { updates, skip } = transitionMock(false)
  render(<ThemeToggle />)
  await user.click(screen.getByRole('button', { name: 'Ativar modo escuro' }))
  await user.click(screen.getByRole('button', { name: 'Ativar modo escuro' }))
  expect(skip).toHaveBeenCalledTimes(1)
  act(() => updates.forEach(update => update()))
  expect(document.documentElement.dataset.theme).toBe('light')
  expect(localStorage.getItem('kenko-theme')).toBe('light')
  expect(screen.getByRole('button', { name: 'Ativar modo escuro' })).toBeEnabled()
})

it('dispensa a transição em movimento reduzido e conserva a preferência mesmo com storage bloqueado', async () => {
  const user = userEvent.setup()
  const { start } = transitionMock()
  vi.stubGlobal('matchMedia', vi.fn().mockReturnValue({ matches: true }))
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new DOMException('Bloqueado', 'SecurityError') })
  render(<ThemeToggle />)
  await user.click(screen.getByRole('button', { name: 'Ativar modo escuro' }))
  expect(start).not.toHaveBeenCalled()
  expect(document.documentElement.dataset.theme).toBe('dark')
  expect(screen.getByRole('button', { name: 'Ativar modo claro' })).toBeEnabled()
})

it('alterna normalmente quando o navegador não oferece View Transitions', async () => {
  const user = userEvent.setup()
  Object.defineProperty(document, 'startViewTransition', { configurable: true, value: undefined })
  render(<ThemeToggle />)
  await user.click(screen.getByRole('button', { name: 'Ativar modo escuro' }))
  expect(document.documentElement.dataset.theme).toBe('dark')
  expect(localStorage.getItem('kenko-theme')).toBe('dark')
})
