import { useSearchParams } from 'react-router'
import { CountCard, MetricCard } from '../../../shared/components/DashboardCard'
import { FadeTransition } from '../../../shared/components/FadeTransition'
import { UpcomingAppointments } from '../components/UpcomingAppointments'
import { QueryState } from '../../../shared/components/QueryState'
import { useHome } from '../api'
import { durationDifference, formatDay, readHomeMonth } from '../data/home'
import { formatDuration } from '../../../shared/utils/duration'
import type { HomeData } from '../data/home'

/** Com data, apresenta os dados recebidos (usado nos testes); sem data, busca o mês da URL na API. */
export function HomePage({ data }: { data?: HomeData }) {
  const [searchParams] = useSearchParams()
  const month = readHomeMonth(searchParams.get('month'))
  return data ? <HomeTransition data={data} month={month} /> : <HomeLoader month={month} />
}

function HomeLoader({ month }: { month: string }) {
  const query = useHome(month)
  return <QueryState query={query}>{snapshot => <HomeTransition {...snapshot} />}</QueryState>
}

function HomeTransition({ data, month }: { data: HomeData; month: string }) {
  return <FadeTransition value={{ data, month }} transitionKey={month}>
    {displayed => <HomeContent {...displayed} />}
  </FadeTransition>
}

function HomeContent({ data, month }: { data: HomeData; month: string }) {
  const { bestDay, peakHour, bestRoom } = data
  const monthName = new Intl.DateTimeFormat('pt-BR', { month: 'short', timeZone: 'UTC' })
    .format(new Date(`${month}-15T12:00:00Z`))

  return (
    <div>
      <div className="mt-8 grid grid-cols-1 gap-5 min-[1000px]:grid-cols-[var(--spacing-sidebar)_minmax(0,1fr)]">
        <aside className="grid grid-cols-2 gap-2 sm:grid-cols-4 min-[1000px]:flex min-[1000px]:flex-col" aria-label="Resumo mensal de consultas">
          <div className="flex min-h-status-card flex-col items-center justify-center rounded-card bg-primary text-background dark:shadow-card" aria-label={`Mês selecionado: ${month}`}>
            <span className="text-month leading-[.85] font-semibold capitalize">{monthName}</span><span className="text-month leading-[.85] font-semibold">{month.slice(0, 4)}</span>
          </div>
          <CountCard label="Completas" value={data.appointments.complete} tone="dark" />
          <CountCard label="Pendentes" value={data.appointments.pending} />
          <CountCard label="Canceladas" value={data.appointments.cancelled} />
        </aside>
        <div className="min-w-0">
          <div className="pt-2 pb-4">
            <h1 className="text-metric leading-tight font-bold tracking-tight min-[1000px]:text-page">Olá, {data.clinic.name}</h1>
            <p className="mt-1 leading-snug">Aqui estão as informações gerais sobre as consultas do seu mês.</p>
          </div>
          <section className="grid grid-cols-2 gap-1 min-[1000px]:grid-cols-[repeat(3,minmax(0,1fr))_minmax(0,2fr)]" aria-label="Indicadores mensais">
            <MetricCard title="Melhor Dia" value={bestDay ? formatDay(bestDay.date) : '—'}
              detail={bestDay ? `(${bestDay.appointmentCount} consultas)` : 'Sem dados no período'}
              to={bestDay ? `/calendar/${bestDay.date}` : undefined} />
            <MetricCard title="Hora de pico" value={peakHour ? `${String(peakHour.hour).padStart(2, '0')}:00` : '—'}
              detail={peakHour ? `(${new Intl.NumberFormat('pt-BR', { signDisplay: 'exceptZero', maximumFractionDigits: 1 }).format(peakHour.aboveAverage)} consultas acima da média)` : 'Sem dados no período'} />
            <MetricCard title="Melhor sala" value={bestRoom?.name ?? '—'}
              detail={bestRoom ? `(${bestRoom.appointmentCount} consultas)` : 'Sem dados no período'} />
            <MetricCard title="Mediana de atendimento" to="/analytics"
              value={formatDuration(data.attendanceDuration.seconds)}
              detail={durationDifference(data.attendanceDuration.differenceSeconds)} />
          </section>
          <UpcomingAppointments appointments={data.upcomingAppointments} />
        </div>
      </div>
    </div>
  )
}
