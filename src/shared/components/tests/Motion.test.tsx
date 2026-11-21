import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'
import { analyticsMock } from '../../../../mocks/analytics/analytics'
import { AnalyticsCharts } from '../../../features/analytics/components/AnalyticsCharts'
import { DayPeriodChart } from '../../../features/day/components/DayPeriodChart'
import { ColumnChart } from '../ColumnChart'
import { QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter, Route, Routes } from 'react-router'
import { createTestQueryClient } from '../../../test/renderWithProviders'
import { envelope, jsonResponse, stubFetch } from '../../../test/http'
import { AnalyticsPage } from '../../../features/analytics/pages/AnalyticsPage'
import { DayPage } from '../../../features/day/pages/DayPage'
import { diaMock } from '../../../../mocks/day/dia'
import { HorizontalBars } from '../../../features/analytics/components/HorizontalBars'
import { barDuration, chartDuration } from '../../utils/motion'

it('conserva os elementos animados ao re-renderizar ou abrir tooltip, reiniciando apenas para novos dados', async () => {
  const user = userEvent.setup()
  const points = [{ label: '7', count: 4, description: '07:00 — 4 consultas', fill: 'blue' }]
  const view = render(<ColumnChart points={points} label="Horários" />)
  const bar = screen.getByLabelText('07:00 — 4 consultas')
  expect(bar).toHaveAttribute('height', '112')
  await user.hover(bar)
  expect(screen.getByRole('tooltip')).toHaveTextContent('07:00 — 4 consultas')
  expect(screen.getByLabelText('07:00 — 4 consultas')).toBe(bar)
  view.rerender(<ColumnChart points={structuredClone(points)} label="Horários" />)
  expect(screen.getByLabelText('07:00 — 4 consultas')).toBe(bar)
  view.rerender(<ColumnChart points={[{ ...points[0], count: 0, description: '07:00 — 0 consultas' }]} label="Horários" />)
  expect(bar).not.toBeInTheDocument()
  expect(screen.getByLabelText('07:00 — 0 consultas')).toHaveAttribute('fill', 'transparent')
})

it('preserva barras, linhas, pontos e heatmap em rerenders com os mesmos valores', () => {
  const view = render(<AnalyticsCharts data={analyticsMock.data} />)
  const cells = screen.getAllByRole('cell')
  const bars = screen.getAllByRole('img').flatMap(chart => [...chart.querySelectorAll('rect, path, circle')])
  expect(bars.length).toBeGreaterThan(10)
  expect(bars.some(element => element.getAttribute('pathLength') === '1')).toBe(true)
  view.rerender(<AnalyticsCharts data={structuredClone(analyticsMock.data)} />)
  cells.forEach(cell => expect(cell).toBeInTheDocument())
  bars.forEach(bar => expect(bar).toBeInTheDocument())
})

it('o resumo do Dia preserva a barra em rerender e substitui a entrada ao carregar novos valores', () => {
  const view = render(<DayPeriodChart morning={2} afternoon={4} />)
  const bars = screen.getByRole('img').querySelectorAll('[aria-hidden]')
  view.rerender(<DayPeriodChart morning={2} afternoon={4} />)
  expect(bars[0]).toBeInTheDocument()
  view.rerender(<DayPeriodChart morning={0} afternoon={0} />)
  expect(bars[0]).not.toBeInTheDocument()
  expect(screen.getByRole('img', { name: 'Manhã: 0; Tarde: 0' }).querySelector('[aria-hidden]')).toHaveStyle({ height: '0%' })
})

it('KPIs de Analytics preservam a entrada em rerender e renovam apenas o indicador alterado', async () => {
  stubFetch(() => jsonResponse(envelope(analyticsMock.data)))
  const client = createTestQueryClient()
  const page = () => <QueryClientProvider client={client}><MemoryRouter initialEntries={['/analytics?period=month&reference=2026-10']}><AnalyticsPage /></MemoryRouter></QueryClientProvider>
  const view = render(page())
  const section = await screen.findByRole('region', { name: 'Indicadores do período' })
  const cards = within(section).getAllByRole('article')
  view.rerender(page())
  cards.forEach(card => expect(card).toBeInTheDocument())
  act(() => client.setQueryData(['analytics', 'month', '2026-10'], {
    ...analyticsMock.data, kpis: { ...analyticsMock.data.kpis,
      botCompletion: { ...analyticsMock.data.kpis.botCompletion, percentage: 75 },
    },
  }))
  expect(await screen.findByText('75%')).toBeVisible()
  expect(cards[0]).not.toBeInTheDocument()
  expect(cards[1]).toBeInTheDocument()
})

it('KPIs do Dia preservam a entrada em rerender e renovam a entrada com dados novos sem alterar valores', () => {
  const page = (total: number) => <MemoryRouter initialEntries={['/calendar/2026-11-10']}><Routes>
    <Route path="/calendar/:date" element={<DayPage data={{ ...diaMock.data, summary: { ...diaMock.data.summary, total } }} />} />
  </Routes></MemoryRouter>
  const view = render(page(4))
  const total = screen.getByRole('article', { name: 'Total' })
  view.rerender(page(4))
  expect(total).toBeInTheDocument()
  view.rerender(page(5))
  expect(total).not.toBeInTheDocument()
  expect(screen.getByRole('article', { name: 'Total' })).toHaveTextContent('5')
})

it('mede o eixo horizontal e dá a barras menores durações proporcionais, sem medir de novo em rerenders comuns', () => {
  const measure = vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 600, 128))
  const rows = [
    { label: 'Longa', description: '100 consultas', segments: [{ width: 100, color: 'bg-primary' }] },
    { label: 'Curta', description: '50 consultas', segments: [{ width: 50, color: 'bg-primary' }] },
    { label: 'Empilhada', description: '40 consultas', segments: [{ width: 20, color: 'bg-tertiary' }, { width: 20, color: 'bg-secondary' }] },
  ]
  const view = render(<HorizontalBars rows={rows} />)
  const bars = screen.getAllByRole('img')
  expect(bars[0]).toHaveStyle({ animationDuration: '1050ms' })
  expect(bars[1]).toHaveStyle({ animationDuration: '525ms' })
  expect(bars[2]).toHaveStyle({ animationDuration: '420ms' })
  const calls = measure.mock.calls.length
  view.rerender(<HorizontalBars rows={structuredClone(rows)} />)
  expect(screen.getAllByRole('img')[0]).toBe(bars[0])
  expect(measure).toHaveBeenCalledTimes(calls)
  measure.mockReturnValue(new DOMRect(0, 0, 400, 128))
  view.rerender(<HorizontalBars rows={[{ ...rows[0], description: 'Novos dados' }]} />)
  expect(screen.getByRole('img')).toHaveStyle({ animationDuration: '650ms' })
})

it('as colunas menores param primeiro, mantendo dados e origem comuns', () => {
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 600, 200))
  render(<ColumnChart label="Contagens" points={[
    { label: 'A', count: 4, description: 'Quatro', fill: 'blue' },
    { label: 'B', count: 2, description: 'Duas', fill: 'blue' },
  ]} />)
  expect(screen.getByLabelText('Quatro')).toHaveStyle({ animationDuration: '250ms' })
  expect(screen.getByLabelText('Duas')).toHaveStyle({ animationDuration: '125ms' })
  expect(screen.getByLabelText('Quatro')).toHaveAttribute('height', '112')
  expect(screen.getByLabelText('Duas')).toHaveAttribute('height', '56')
})

it('limita duração de gráficos pequenos e grandes e mantém zero sem duração negativa', () => {
  expect(chartDuration(0)).toBe(250)
  expect(chartDuration(300)).toBe(450)
  expect(chartDuration(1200)).toBe(1450)
  expect(barDuration(1000, 0)).toBe(1)
  expect(barDuration(1000, 0.25)).toBe(250)
})
