import { act, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { MemoryRouter, Route, Routes, useLocation, useNavigate, useParams } from 'react-router'
import { PageTransition } from '../PageTransition'

afterEach(() => vi.useRealTimers())

function Shell() {
  const navigate = useNavigate()
  return <><button onClick={() => navigate('/calendar/2026-11-21?origin=day')}>Dia</button>
    <button onClick={() => navigate('/showcase')}>Showcase</button>
    <button onClick={() => navigate(-1)}>Voltar</button><PageTransition /></>
}

function Content() {
  const location = useLocation()
  const params = useParams()
  return <article><h1>{location.pathname}</h1><output>{location.search}</output><span>{params.date}</span></article>
}

function setup() {
  vi.useFakeTimers()
  render(<MemoryRouter initialEntries={['/home?month=2026-10']}><Routes>
    <Route element={<Shell />}>
      <Route path="home" element={<Content />} />
      <Route path="calendar/:date" element={<Content />} />
      <Route path="showcase" element={<Content />} />
    </Route>
  </Routes></MemoryRouter>)
}

it('congela parâmetros e busca junto do conteúdo anterior e faz saída/entrada sem sobreposição', () => {
  setup()
  act(() => screen.getByText('Dia').click())
  expect(screen.getByRole('heading')).toHaveTextContent('/home')
  expect(screen.getByRole('status')).toHaveTextContent('?month=2026-10')
  expect(screen.getByRole('article').closest('[inert]')).not.toBeNull()
  expect(screen.getByRole('article').parentElement).toHaveClass('pt-0')
  act(() => vi.advanceTimersByTime(150))
  expect(screen.getAllByRole('article')).toHaveLength(1)
  expect(screen.getByRole('heading')).toHaveTextContent('/calendar/2026-11-21')
  expect(screen.getByRole('status')).toHaveTextContent('?origin=day')
  expect(screen.getByText('2026-11-21')).toBeInTheDocument()
  expect(screen.getByRole('article').parentElement).toHaveClass('pt-8')
  act(() => vi.advanceTimersByTime(220))
  expect(screen.getByRole('article').closest('[inert]')).toBeNull()
  act(() => screen.getByText('Voltar').click())
  act(() => vi.runAllTimers())
  expect(screen.getByRole('heading')).toHaveTextContent('/home')
  expect(screen.getByRole('article').parentElement).toHaveClass('pt-0')
})

it('interrompe navegação para um terceiro destino e restaura voltar durante a saída', () => {
  setup()
  act(() => screen.getByText('Dia').click())
  act(() => screen.getByText('Showcase').click())
  act(() => vi.runAllTimers())
  expect(screen.getByRole('heading')).toHaveTextContent('/showcase')
  act(() => screen.getByText('Voltar').click())
  act(() => screen.getByText('Showcase').click())
  act(() => vi.runAllTimers())
  expect(screen.getAllByRole('heading')).toHaveLength(1)
  expect(screen.getByRole('heading')).toHaveTextContent('/showcase')
})
