import { act, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { FadeTransition } from '../FadeTransition'

afterEach(() => vi.useRealTimers())

const content = (value: { month: string; count: number }) => <output>{value.month}: {value.count}</output>

it('preserva o snapshot inteiro durante a saída e aplica a resposta mais recente sem reiniciar o timer', () => {
  vi.useFakeTimers()
  const view = render(<FadeTransition transitionKey="out" value={{ month: 'out', count: 10 }}>{content}</FadeTransition>)
  view.rerender(<FadeTransition transitionKey="nov" value={{ month: 'nov', count: 20 }}>{content}</FadeTransition>)
  expect(screen.getByText('out: 10').parentElement).toHaveAttribute('inert')
  act(() => vi.advanceTimersByTime(100))
  view.rerender(<FadeTransition transitionKey="nov" value={{ month: 'nov', count: 25 }}>{content}</FadeTransition>)
  expect(screen.queryByText('nov: 25')).not.toBeInTheDocument()
  act(() => vi.advanceTimersByTime(50))
  expect(screen.getByText('nov: 25')).toBeInTheDocument()
  act(() => vi.advanceTimersByTime(220))
  expect(screen.getByText('nov: 25').parentElement).not.toHaveAttribute('inert')
})

it('atualiza dados na mesma chave sem fade nem bloqueio de interação', () => {
  vi.useFakeTimers()
  const view = render(<FadeTransition transitionKey="out" value={{ month: 'out', count: 10 }}>{content}</FadeTransition>)
  view.rerender(<FadeTransition transitionKey="out" value={{ month: 'out', count: 11 }}>{content}</FadeTransition>)
  expect(screen.getByText('out: 11').parentElement).not.toHaveAttribute('inert')
  expect(vi.getTimerCount()).toBe(0)
  view.rerender(<FadeTransition transitionKey="nov" value={{ month: 'nov', count: 20 }}>{content}</FadeTransition>)
  expect(screen.getByText('out: 11')).toBeInTheDocument()
  view.unmount()
  expect(vi.getTimerCount()).toBe(0)
})

it('mantém o bloqueio até terminar a entrada e cancela seus timers ao escolher outro destino', () => {
  vi.useFakeTimers()
  const view = render(<FadeTransition transitionKey="out" value={{ month: 'out', count: 10 }}>{content}</FadeTransition>)
  view.rerender(<FadeTransition transitionKey="nov" value={{ month: 'nov', count: 20 }}>{content}</FadeTransition>)
  act(() => vi.advanceTimersByTime(170))
  expect(screen.getByText('nov: 20').parentElement).toHaveAttribute('inert')
  act(() => vi.advanceTimersByTime(199))
  expect(screen.getByText('nov: 20').parentElement).toHaveAttribute('inert')
  view.rerender(<FadeTransition transitionKey="dez" value={{ month: 'dez', count: 30 }}>{content}</FadeTransition>)
  act(() => vi.advanceTimersByTime(1))
  expect(screen.getByText('nov: 20').parentElement).toHaveAttribute('inert')
  act(() => vi.advanceTimersByTime(149))
  expect(screen.getByText('dez: 30').parentElement).toHaveAttribute('inert')
  act(() => vi.advanceTimersByTime(219))
  expect(screen.getByText('dez: 30').parentElement).toHaveAttribute('inert')
  act(() => vi.advanceTimersByTime(1))
  expect(screen.getByText('dez: 30').parentElement).not.toHaveAttribute('inert')
  expect(vi.getTimerCount()).toBe(0)
})

it('navegação rápida exibe apenas o destino final e movimento reduzido dispensa a espera', () => {
  vi.useFakeTimers()
  vi.stubGlobal('matchMedia', vi.fn().mockReturnValue({ matches: true }))
  const view = render(<FadeTransition transitionKey="out" value={{ month: 'out', count: 10 }}>{content}</FadeTransition>)
  for (const month of ['nov', 'dez']) {
    view.rerender(<FadeTransition transitionKey={month} value={{ month, count: 20 }}>{content}</FadeTransition>)
  }
  act(() => vi.advanceTimersByTime(0))
  expect(screen.getByText('dez: 20').parentElement).not.toHaveAttribute('inert')
  expect(screen.queryByText('nov: 20')).not.toBeInTheDocument()
})
