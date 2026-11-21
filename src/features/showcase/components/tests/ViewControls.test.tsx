import { render, screen, within } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { ViewControls } from '../views/ViewControls'
import type { View } from '../../types'

const view: Extract<View, { type: 'clinic_information' }> = {
  type: 'clinic_information', options: [{ id: 'menu', label: 'Voltar ao menu' }],
  clinic: {
    id: 'clinic', name: 'Clínica da API', address: 'Rua Real, 12', phone: '1199999999',
    openingHours: [
      { weekdays: [1, 2, 3, 4, 5], opensAt: '07:00', closesAt: '18:00' },
      { weekdays: [6], opensAt: '09:00', closesAt: '13:00' },
      { weekdays: [0], closed: true },
    ],
    specialties: [{ id: 'sp1', name: 'Cardiologia' }, { id: 'sp2', name: 'Clínico geral' }],
  },
}

it('formata dados reais da clínica com emojis, rótulos em negrito, horários e especialidades em linhas próprias', () => {
  render(<ViewControls view={view} disabled={false} onSend={vi.fn()} />)
  const section = screen.getByRole('region', { name: 'Informações da clínica' })
  const clinic = within(section)
  expect(clinic.getByText('Clínica da API').tagName).toBe('STRONG')
  expect(clinic.getByText('Clínica da API').parentElement).toHaveTextContent('🏥 Clínica da API')
  expect(clinic.getByText('Rua Real, 12')).toBeVisible()
  expect(clinic.getByText('Telefone:').tagName).toBe('STRONG')
  expect(clinic.getByText('Telefone:').parentElement).toHaveTextContent('1199999999')
  expect(clinic.getByText('Horário de Funcionamento:').parentElement).toHaveTextContent('🕒')
  expect(clinic.getAllByRole('listitem').map(item => item.textContent)).toEqual([
    'Seg a Sex: 07:00 às 18:00', 'Sáb: 09:00 às 13:00', 'Dom: Fechado',
  ])
  expect(clinic.getByText('Seg a Sex:').tagName).toBe('STRONG')
  expect(clinic.getByText('Especialidades:').parentElement).toHaveTextContent('🩺')
  expect(clinic.getByText('Especialidades:').parentElement?.nextElementSibling).toHaveTextContent('Cardiologia, Clínico geral')
  expect(screen.getByRole('button', { name: 'Voltar ao menu' })).toBeEnabled()
})

it('enumera dias não consecutivos sem apresentar expediente nos dias intermediários', () => {
  render(<ViewControls view={{ ...view, clinic: { ...view.clinic, openingHours: [
    { weekdays: [1, 3, 5], opensAt: '08:00', closesAt: '12:00' },
  ] } }} disabled={false} onSend={vi.fn()} />)
  expect(screen.getByRole('listitem')).toHaveTextContent('Seg, Qua, Sex: 08:00 às 12:00')
})
