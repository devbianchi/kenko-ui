import { QueryClientProvider } from '@tanstack/react-query'
import { act, configure, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { ShowcasePage } from '../pages/ShowcasePage'
import { envelope, jsonResponse, stubFetch } from '../../../test/http'
import { createTestQueryClient } from '../../../test/renderWithProviders'

type Call = { method: string; path: string; body: Record<string, unknown> | undefined }

// Respostas agora têm no mínimo 1 s de apresentação de digitação.
beforeEach(() => configure({ asyncUtilTimeout: 2500 }))
afterEach(() => { vi.useRealTimers(); configure({ asyncUtilTimeout: 1000 }) })

const menu = {
  type: 'options',
  options: [
    { id: 'opt_schedule', label: 'Agendar uma consulta' },
    { id: 'opt_clinic_info', label: 'Ver informações da clínica' },
    { id: 'opt_appointments', label: 'Ver ou cancelar um agendamento' },
  ],
}
const slot = (id: string, startsAt: string) => ({
  id, startsAt, endsAt: startsAt.replace(':00:00', ':30:00'),
  doctor: { id: 'dr_3', name: 'Dra. Helena' }, room: { id: 'room_3', name: 'Sala 3' },
})
const slotsView = { type: 'slots', searchResult: 'available', slots: [slot('slot_1', '2026-11-20T07:00:00-03:00')] }
const patientForm = {
  type: 'patient_form',
  fields: [{ name: 'name', type: 'text', required: true }, { name: 'birthDate', type: 'date', required: true }],
  selectedSlot: slot('slot_1', '2026-11-20T07:00:00-03:00'),
}
const message = (id: string, text: string) => ({ id, author: 'bot', text, sentAt: '2026-11-10T12:00:00-03:00' })
const greeting = message('msg_1', 'Olá! Sou o assistente Kenko. Como posso ajudar?')

function conversation(revision: number, view: unknown, messages: unknown[] = [], status = 'active') {
  return {
    conversation: { id: 'cv_1', effectiveStatus: status, revision, step: 'menu', attemptId: null },
    messages,
    view,
    availableActions: status === 'active' ? ['exit'] : [],
  }
}

function listOf(status = 'active') {
  return jsonResponse(envelope([{ id: 'cv_1', effectiveStatus: status, lastInteractionAt: '2026-11-10T12:00:00-03:00' }]))
}

/**
 * API falsa do bot: registra cada chamada e responde com handler. Listagem e leitura da conversa
 * têm respostas padrão, que o handler pode substituir.
 */
function fakeApi(handler: (call: Call) => Response | Promise<Response> | undefined, listStatus = 'active') {
  const calls: Call[] = []
  stubFetch((url, init) => {
    const call: Call = {
      method: init?.method ?? 'GET',
      path: url.pathname.replace(/^\/api/, '') + url.search,
      body: init?.body ? JSON.parse(String(init.body)) : undefined,
    }
    calls.push(call)
    const response = handler(call)
    if (response) return response
    if (call.method === 'GET' && call.path.startsWith('/conversations?ids=')) return listOf(listStatus)
    if (call.method === 'GET' && call.path === '/conversations/cv_1') return jsonResponse(conversation(0, menu))
    return jsonResponse({ error: { code: 'ROUTE_NOT_FOUND', message: 'Rota não encontrada.' } }, 404)
  })
  return calls
}

const interactions = (calls: Call[]) => calls.filter(call => call.method === 'POST' && call.path.endsWith('/interactions'))

function renderShowcase() {
  render(<QueryClientProvider client={createTestQueryClient()}><ShowcasePage /></QueryClientProvider>)
  return userEvent.setup()
}

async function startConversation(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole('button', { name: 'Nova Conversa' }))
  await screen.findByRole('article', { name: 'Mensagem do Kenko BOT' })
}

it('começa vazio e cria a conversa com a saudação e o menu vindos da API', async () => {
  const calls = fakeApi(call => (call.method === 'POST' && call.path === '/conversations'
    ? jsonResponse(conversation(0, menu, [greeting]), 201) : undefined))
  const user = renderShowcase()
  expect(screen.getByRole('status')).toHaveTextContent('Inicie uma nova conversa')

  await startConversation(user)

  expect(screen.getByRole('article', { name: 'Mensagem do Kenko BOT' })).toHaveTextContent(greeting.text)
  for (const label of ['Agendar uma consulta', 'Ver informações da clínica', 'Ver ou cancelar um agendamento', 'Sair']) {
    expect(screen.getByRole('button', { name: label })).toBeEnabled()
  }
  const creation = calls.find(call => call.path === '/conversations')
  expect(String(creation?.body?.contactId)).toMatch(/^ui_/)
  expect(await within(screen.getByRole('complementary', { name: 'Conversas' })).findByText('15m')).toBeVisible()
  expect(JSON.parse(localStorage.getItem('kenko:showcase:v1:ids') ?? '[]')).toEqual(['cv_1'])
})

it('envia a opção escolhida com actionId novo e a revisão atual, e registra a entrada do usuário', async () => {
  const especialidades = { type: 'options', options: [{ id: 'sp_3', label: 'Dermatologia' }] }
  const calls = fakeApi(call => {
    if (call.path === '/conversations' && call.method === 'POST') return jsonResponse(conversation(0, menu, [greeting]), 201)
    if (call.path.endsWith('/interactions')) return jsonResponse(conversation(1, especialidades, [message('msg_2', 'Qual especialidade você procura?')]))
    return undefined
  })
  const user = renderShowcase()
  await startConversation(user)

  await user.click(screen.getByRole('button', { name: 'Agendar uma consulta' }))

  expect(await screen.findByRole('button', { name: 'Dermatologia' })).toBeVisible()
  expect(screen.getByRole('article', { name: 'Sua mensagem' })).toHaveTextContent('Agendar uma consulta')
  expect(screen.getAllByRole('article', { name: 'Mensagem do Kenko BOT' })[1]).toHaveTextContent('Qual especialidade você procura?')
  expect(screen.getAllByRole('article', { name: 'Mensagem do Kenko BOT' })[0]).not.toHaveClass('motion-safe:animate-chat-message')
  expect(screen.getAllByRole('article', { name: 'Mensagem do Kenko BOT' })[1]).toHaveClass('motion-safe:animate-chat-message')
  const [sent] = interactions(calls)
  expect(sent.body).toMatchObject({ expectedRevision: 0, input: { type: 'select_option', optionId: 'opt_schedule' } })
  expect(String(sent.body?.actionId)).toMatch(/^act_/)
})

it('conclui o agendamento sem gravar nome nem nascimento na transcrição local', async () => {
  const calls = fakeApi(call => {
    if (call.path === '/conversations' && call.method === 'POST') return jsonResponse(conversation(0, menu, [greeting]), 201)
    const input = call.body?.input as { type: string } | undefined
    if (input?.type === 'select_option') return jsonResponse(conversation(1, slotsView, [message('msg_2', 'Estes são os horários disponíveis.')]))
    if (input?.type === 'select_slot') return jsonResponse(conversation(2, patientForm, [message('msg_3', 'Informe nome e data de nascimento.')]))
    if (input?.type === 'submit_patient') return jsonResponse(conversation(3, menu, [message('msg_4', 'Consulta confirmada para 20/11 às 07h.')]))
    return undefined
  })
  const user = renderShowcase()
  await startConversation(user)
  await user.click(screen.getByRole('button', { name: 'Agendar uma consulta' }))
  await user.click(await screen.findByRole('button', { name: /20\/11 às 07:00 · Dra\. Helena · Sala 3/ }))

  await user.type(await screen.findByLabelText('Nome completo'), 'Ana Silva')
  await user.type(screen.getByLabelText('Data de nascimento'), '1998-04-15')
  await user.click(screen.getByRole('button', { name: 'Confirmar' }))

  expect(await screen.findByText('Consulta confirmada para 20/11 às 07h.')).toBeVisible()
  const submitted = interactions(calls).at(-1)
  expect(submitted?.body).toMatchObject({ expectedRevision: 2, input: { type: 'submit_patient', patient: { name: 'Ana Silva', birthDate: '1998-04-15' } } })
  expect(screen.getAllByRole('article', { name: 'Sua mensagem' }).at(-1)).toHaveTextContent('Dados do paciente informados')
  const stored = localStorage.getItem('kenko:showcase:v1:transcript:cv_1') ?? ''
  expect(stored).toContain('Dados do paciente informados')
  expect(stored).not.toContain('Ana Silva')
  expect(stored).not.toContain('1998-04-15')
}, 10_000)

it('mostra o erro do nome junto do campo, mantém o que foi digitado e não registra a entrada', async () => {
  fakeApi(call => {
    if (call.path === '/conversations' && call.method === 'POST') return jsonResponse(conversation(0, patientForm, [greeting]), 201)
    if (call.path.endsWith('/interactions')) {
      return jsonResponse({ error: { code: 'INVALID_NAME', message: 'Nome inválido.', fields: { 'patient.name': 'Informe de 1 a 100 caracteres.' } } }, 400)
    }
    return undefined
  })
  const user = renderShowcase()
  await startConversation(user)
  await user.type(screen.getByLabelText('Nome completo'), '   x')
  await user.type(screen.getByLabelText('Data de nascimento'), '1998-04-15')
  await user.click(screen.getByRole('button', { name: 'Confirmar' }))

  expect(await screen.findByText('Informe de 1 a 100 caracteres.')).toBeVisible()
  expect(screen.getByLabelText('Nome completo')).toHaveValue('   x')
  expect(screen.getByLabelText('Nome completo')).toHaveAttribute('aria-invalid', 'true')
  expect(screen.queryByRole('article', { name: 'Sua mensagem' })).not.toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Confirmar' })).toBeEnabled()
})

it('horário ocupado aplica a nova oferta devolvida pela API e avisa', async () => {
  const novaOferta = { type: 'slots', searchResult: 'available', slots: [slot('slot_2', '2026-11-21T09:00:00-03:00')] }
  fakeApi(call => {
    if (call.path === '/conversations' && call.method === 'POST') return jsonResponse(conversation(0, slotsView, [greeting]), 201)
    if (call.path.endsWith('/interactions')) {
      return jsonResponse({ error: { code: 'SLOT_UNAVAILABLE', message: 'Horário ocupado.' }, ...conversation(1, novaOferta), result: null }, 409)
    }
    return undefined
  })
  const user = renderShowcase()
  await startConversation(user)
  await user.click(screen.getByRole('button', { name: /20\/11 às 07:00/ }))

  expect(await screen.findByRole('button', { name: /21\/11 às 09:00/ })).toBeEnabled()
  expect(screen.queryByRole('button', { name: /20\/11 às 07:00/ })).not.toBeInTheDocument()
  expect(screen.getByText('Este horário acabou de ser ocupado. Escolha outro horário.')).toBeVisible()
})

it('falha de rede deixa a ação pendente e reenvia com o mesmo actionId, conteúdo e revisão', async () => {
  let tentativas = 0
  const calls = fakeApi(call => {
    if (call.path === '/conversations' && call.method === 'POST') return jsonResponse(conversation(0, menu, [greeting]), 201)
    if (call.path.endsWith('/interactions')) {
      tentativas += 1
      if (tentativas === 1) return Promise.reject(new TypeError('Failed to fetch'))
      return jsonResponse(conversation(1, slotsView, [message('msg_2', 'Estes são os horários disponíveis.')]))
    }
    return undefined
  })
  const user = renderShowcase()
  await startConversation(user)
  await user.click(screen.getByRole('button', { name: 'Agendar uma consulta' }))

  expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível confirmar se a ação foi concluída.')
  expect(screen.getByRole('button', { name: 'Ver informações da clínica' })).toBeDisabled()
  await user.click(screen.getByRole('button', { name: 'Reenviar' }))

  expect(await screen.findByRole('button', { name: /20\/11 às 07:00/ })).toBeEnabled()
  const [primeira, reenvio] = interactions(calls)
  expect(reenvio.body).toEqual(primeira.body)
  expect(screen.queryByRole('alert')).not.toBeInTheDocument()
})

it('revisão antiga relê o estado e não reenvia a ação sozinha', async () => {
  const calls = fakeApi(call => {
    if (call.path === '/conversations' && call.method === 'POST') return jsonResponse(conversation(0, menu, [greeting]), 201)
    if (call.path.endsWith('/interactions')) {
      return jsonResponse({ error: { code: 'STALE_CONVERSATION_STATE', message: 'O estado mudou.' } }, 409)
    }
    if (call.method === 'GET' && call.path === '/conversations/cv_1') return jsonResponse(conversation(3, slotsView))
    return undefined
  })
  const user = renderShowcase()
  await startConversation(user)
  await user.click(screen.getByRole('button', { name: 'Agendar uma consulta' }))

  expect(await screen.findByRole('button', { name: /20\/11 às 07:00/ })).toBeEnabled()
  expect(screen.getByText('A conversa mudou em outra tela. Confira as opções e tente de novo.')).toBeVisible()
  expect(interactions(calls)).toHaveLength(1)
  expect(calls.some(call => call.method === 'GET' && call.path === '/conversations/cv_1')).toBe(true)
})

it('restaura recuperação de ação pendente após reabrir e conserva o aviso até confirmar o reenvio', async () => {
  const action = { actionId: 'act_restored', expectedRevision: 0,
    input: { type: 'select_option', optionId: 'opt_schedule' }, label: 'Agendar uma consulta' }
  localStorage.setItem('kenko:showcase:v1:ids', JSON.stringify(['cv_1']))
  localStorage.setItem('kenko:showcase:v1:selected', JSON.stringify('cv_1'))
  localStorage.setItem('kenko:showcase:v1:state:cv_1', JSON.stringify(conversation(0, menu)))
  localStorage.setItem('kenko:showcase:v1:pending:cv_1', JSON.stringify(action))
  let readFails = true
  const calls = fakeApi(call => {
    if (call.method === 'GET' && call.path === '/conversations/cv_1') {
      return readFails ? Promise.reject(new TypeError('Failed to fetch')) : jsonResponse(conversation(0, menu))
    }
    if (call.path.endsWith('/interactions')) return jsonResponse(conversation(1, slotsView, [message('recovered', 'Ação recuperada.')]))
    return undefined
  })
  const user = renderShowcase()
  expect(screen.getByRole('alert')).toHaveTextContent('Não foi possível confirmar se a ação foi concluída.')
  expect(screen.getByRole('button', { name: 'Agendar uma consulta' })).toBeDisabled()
  await user.click(screen.getByRole('button', { name: 'Atualizar estado' }))
  expect(screen.getByRole('button', { name: 'Reenviar' })).toBeEnabled()
  expect(localStorage.getItem('kenko:showcase:v1:pending:cv_1')).toBe(JSON.stringify(action))
  readFails = false
  await user.click(screen.getByRole('button', { name: 'Atualizar estado' }))
  expect(screen.getByRole('alert')).toHaveTextContent('Não foi possível confirmar se a ação foi concluída.')
  expect(screen.getByRole('button', { name: 'Agendar uma consulta' })).toBeDisabled()
  expect(interactions(calls)).toHaveLength(0)
  await user.click(screen.getByRole('button', { name: 'Reenviar' }))
  expect(await screen.findByText('Ação recuperada.')).toBeVisible()
  expect(interactions(calls)).toHaveLength(1)
  expect(interactions(calls)[0].body).toEqual({
    actionId: action.actionId, expectedRevision: action.expectedRevision, input: action.input,
  })
  expect(localStorage.getItem('kenko:showcase:v1:pending:cv_1')).toBeNull()
  expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  expect(screen.getByRole('button', { name: /20\/11 às 07:00/ })).toBeEnabled()
})

it('criação que falha reaproveita o mesmo contato na nova tentativa', async () => {
  let tentativas = 0
  const calls = fakeApi(call => {
    if (call.path === '/conversations' && call.method === 'POST') {
      tentativas += 1
      return tentativas === 1 ? Promise.reject(new TypeError('Failed to fetch')) : jsonResponse(conversation(0, menu, [greeting]), 200)
    }
    return undefined
  })
  const user = renderShowcase()
  await user.click(screen.getByRole('button', { name: 'Nova Conversa' }))
  expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível iniciar a conversa.')

  await startConversation(user)

  const [primeira, segunda] = calls.filter(call => call.path === '/conversations')
  expect(segunda.body?.contactId).toBe(primeira.body?.contactId)
  expect(localStorage.getItem('kenko:showcase:v1:pending-create')).toBeNull()
})

it('ocultar retira a conversa da lista local sem chamar a API', async () => {
  const calls = fakeApi(call => (call.method === 'POST' && call.path === '/conversations'
    ? jsonResponse(conversation(0, menu, [greeting]), 201) : undefined))
  const user = renderShowcase()
  await startConversation(user)
  const antes = calls.filter(call => call.method !== 'GET').length

  const trigger = screen.getByLabelText('Opções da conversa cv_1')
  await user.click(trigger)
  await user.click(within(trigger.closest('li') as HTMLElement).getByRole('menuitem', { name: 'Ocultar conversa' }))

  expect(within(screen.getByRole('complementary', { name: 'Conversas' })).queryAllByRole('listitem')).toHaveLength(0)
  expect(screen.getByRole('status')).toHaveTextContent('Inicie uma nova conversa')
  expect(calls.filter(call => call.method !== 'GET')).toHaveLength(antes)
  expect(JSON.parse(localStorage.getItem('kenko:showcase:v1:hidden') ?? '[]')).toEqual(['cv_1'])
  expect(localStorage.getItem('kenko:showcase:v1:transcript:cv_1')).toContain(greeting.text)
})

it('conversa abandonada desabilita as ações e oferece novo atendimento', async () => {
  fakeApi(call => (call.method === 'POST' && call.path === '/conversations'
    ? jsonResponse(conversation(0, menu, [greeting]), 201) : undefined), 'abandoned')
  const user = renderShowcase()
  await startConversation(user)

  expect(await screen.findByText('Esta conversa ficou inativa por mais de uma hora e não pode continuar.')).toBeVisible()
  expect(screen.getByRole('button', { name: 'Iniciar novo atendimento' })).toBeVisible()
  expect(screen.queryByRole('button', { name: 'Agendar uma consulta' })).not.toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Sair' })).not.toBeInTheDocument()
})

it('reabrir a página restaura a transcrição local e relê o estado sem registrar ação', async () => {
  localStorage.setItem('kenko:showcase:v1:ids', JSON.stringify(['cv_1']))
  localStorage.setItem('kenko:showcase:v1:selected', JSON.stringify('cv_1'))
  localStorage.setItem('kenko:showcase:v1:transcript:cv_1', JSON.stringify([
    { key: 'b:msg_1', author: 'bot', text: greeting.text, at: greeting.sentAt },
  ]))
  const calls = fakeApi(() => undefined)
  renderShowcase()

  expect(screen.getByRole('article', { name: 'Mensagem do Kenko BOT' })).toHaveTextContent(greeting.text)
  expect(await screen.findByRole('button', { name: 'Agendar uma consulta' })).toBeEnabled()
  expect(screen.getByRole('article', { name: 'Mensagem do Kenko BOT' })).not.toHaveClass('motion-safe:animate-chat-message')
  await waitFor(() => expect(calls.some(call => call.method === 'GET' && call.path === '/conversations/cv_1')).toBe(true))
  expect(calls.filter(call => call.method === 'POST')).toHaveLength(0)
})

it('sair encerra a conversa e oferece novo atendimento', async () => {
  const calls = fakeApi(call => {
    if (call.path === '/conversations' && call.method === 'POST') return jsonResponse(conversation(0, menu, [greeting]), 201)
    if (call.path.endsWith('/interactions')) return jsonResponse(conversation(1, { type: 'closed' }, [message('msg_2', 'Até logo!')], 'closed'))
    return undefined
  })
  const user = renderShowcase()
  await startConversation(user)
  await user.click(screen.getByRole('button', { name: 'Sair' }))

  expect(await screen.findByText('Atendimento encerrado.')).toBeVisible()
  expect(screen.getByText('Até logo!')).toBeVisible()
  expect(screen.queryByRole('button', { name: 'Sair' })).not.toBeInTheDocument()
  expect(interactions(calls)[0].body).toMatchObject({ input: { type: 'exit' } })
})

async function timedClick(target: HTMLElement) {
  await act(async () => { fireEvent.click(target) })
}

async function startTimedConversation() {
  renderShowcase()
  await timedClick(screen.getByRole('button', { name: 'Nova Conversa' }))
  expect(screen.getByRole('article', { name: 'Mensagem do Kenko BOT' })).toBeVisible()
}
it('mostra a entrada imediatamente, oculta opções e conserva digitação até exatamente 1 s com API rápida', async () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] })
  const calls = fakeApi(call => {
    if (call.path === '/conversations' && call.method === 'POST') return jsonResponse(conversation(0, menu, [greeting]), 201)
    if (call.path.endsWith('/interactions')) return jsonResponse(conversation(1, slotsView, [message('reply', 'Escolha seu horário.')]))
    return undefined
  })
  await startTimedConversation()
  const button = screen.getByRole('button', { name: 'Agendar uma consulta' })
  act(() => { button.click(); button.click() })
  expect(screen.getByRole('article', { name: 'Sua mensagem' })).toHaveTextContent('Agendar uma consulta')
  expect(screen.getByRole('status', { name: 'Kenko BOT está digitando' })).toBeVisible()
  expect(screen.getByRole('article', { name: 'Sua mensagem' })).toHaveClass('motion-safe:animate-chat-message')
  const preview = screen.getByRole('article', { name: 'Sua mensagem' })
  expect(screen.queryByRole('button', { name: 'Agendar uma consulta' })).not.toBeInTheDocument()
  expect(screen.queryByText('Escolha seu horário.')).not.toBeInTheDocument()
  expect(interactions(calls)).toHaveLength(1)
  expect(localStorage.getItem('kenko:showcase:v1:transcript:cv_1')).not.toContain('Agendar uma consulta')
  await act(async () => { await vi.advanceTimersByTimeAsync(999) })
  expect(screen.getByRole('status', { name: 'Kenko BOT está digitando' })).toBeVisible()
  expect(screen.queryByText('Escolha seu horário.')).not.toBeInTheDocument()
  await act(async () => { await vi.advanceTimersByTimeAsync(1) })
  expect(screen.queryByRole('status', { name: 'Kenko BOT está digitando' })).not.toBeInTheDocument()
  expect(screen.getByText('Escolha seu horário.')).toBeVisible()
  expect(screen.getByRole('article', { name: 'Sua mensagem' })).toBe(preview)
  expect(preview).not.toHaveClass('motion-safe:animate-chat-message')
  expect(screen.getAllByRole('article', { name: 'Sua mensagem' })).toHaveLength(1)
  expect(screen.getByRole('button', { name: /20\/11 às 07:00/ })).toBeEnabled()
})

it('aguarda uma API lenta sem acrescentar outro segundo quando a resposta chega', async () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] })
  let finish: (response: Response) => void = () => { throw new Error('Requisição não iniciada') }
  fakeApi(call => {
    if (call.path === '/conversations' && call.method === 'POST') return jsonResponse(conversation(0, menu, [greeting]), 201)
    if (call.path.endsWith('/interactions')) return new Promise<Response>(resolve => { finish = resolve })
    return undefined
  })
  await startTimedConversation()
  await timedClick(screen.getByRole('button', { name: 'Agendar uma consulta' }))
  await act(async () => { await vi.advanceTimersByTimeAsync(3000) })
  expect(screen.getByRole('status', { name: 'Kenko BOT está digitando' })).toBeVisible()
  await act(async () => finish(jsonResponse(conversation(1, slotsView, [message('reply', 'Resposta lenta recebida.')]))))
  expect(screen.getByText('Resposta lenta recebida.')).toBeVisible()
  expect(screen.queryByRole('status', { name: 'Kenko BOT está digitando' })).not.toBeInTheDocument()
})

it('reenvio conserva uma única entrada provisória e a mesma ação após falha incerta', async () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] })
  let attempts = 0
  const calls = fakeApi(call => {
    if (call.path === '/conversations' && call.method === 'POST') return jsonResponse(conversation(0, menu, [greeting]), 201)
    if (call.path.endsWith('/interactions')) return ++attempts === 1
      ? Promise.reject(new TypeError('Failed to fetch'))
      : jsonResponse(conversation(1, slotsView, [message('reply', 'Horários recebidos.')]))
    return undefined
  })
  await startTimedConversation()
  await timedClick(screen.getByRole('button', { name: 'Agendar uma consulta' }))
  await act(async () => { await vi.advanceTimersByTimeAsync(1000) })
  expect(screen.getByRole('alert')).toHaveTextContent('Não foi possível confirmar')
  expect(screen.getAllByRole('article', { name: 'Sua mensagem' })).toHaveLength(1)
  const preview = screen.getByRole('article', { name: 'Sua mensagem' })
  const animationClass = preview.className
  await timedClick(screen.getByRole('button', { name: 'Reenviar' }))
  expect(screen.getAllByRole('article', { name: 'Sua mensagem' })).toHaveLength(1)
  expect(screen.getByRole('article', { name: 'Sua mensagem' })).toBe(preview)
  expect(preview.className).toBe(animationClass)
  await act(async () => { await vi.advanceTimersByTimeAsync(1000) })
  expect(screen.getByText('Horários recebidos.')).toBeVisible()
  expect(screen.getByRole('article', { name: 'Sua mensagem' })).toBe(preview)
  expect(preview).not.toHaveClass('motion-safe:animate-chat-message')
  expect(screen.getAllByRole('article', { name: 'Sua mensagem' })).toHaveLength(1)
  expect(interactions(calls)[1].body).toEqual(interactions(calls)[0].body)
})

it('conversas independentes mantêm sua digitação e preview ao alternar a seleção', async () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] })
  let count = 0
  fakeApi(call => {
    if (call.path === '/conversations' && call.method === 'POST') {
      const state = conversation(0, menu, [greeting])
      return jsonResponse({ ...state, conversation: { ...state.conversation, id: `cv_${++count}` } }, 201)
    }
    if (call.path.startsWith('/conversations?ids=')) return jsonResponse(envelope(
      call.path.split('ids=')[1].split(',').map(id => ({ id, effectiveStatus: 'active', lastInteractionAt: greeting.sentAt }))))
    if (call.path === '/conversations/cv_2') {
      const state = conversation(0, menu)
      return jsonResponse({ ...state, conversation: { ...state.conversation, id: 'cv_2' } })
    }
    if (call.path.endsWith('/interactions')) return jsonResponse(conversation(1, slotsView, [message('reply', 'Resposta da primeira conversa.')]))
    return undefined
  })
  await startTimedConversation()
  await timedClick(screen.getByRole('button', { name: 'Agendar uma consulta' }))
  await timedClick(screen.getByRole('button', { name: 'Nova Conversa' }))
  await act(async () => { await vi.advanceTimersByTimeAsync(370) })
  expect(screen.queryByRole('article', { name: 'Sua mensagem' })).not.toBeInTheDocument()
  expect(screen.queryByRole('status', { name: 'Kenko BOT está digitando' })).not.toBeInTheDocument()
  const list = screen.getByRole('complementary', { name: 'Conversas' })
  await timedClick(within(list).getAllByRole('button', { name: /^Kenko BOT/ })[1])
  await act(async () => { await vi.advanceTimersByTimeAsync(370) })
  expect(screen.getByRole('article', { name: 'Sua mensagem' })).toHaveTextContent('Agendar uma consulta')
  expect(screen.getByRole('article', { name: 'Sua mensagem' })).not.toHaveClass('motion-safe:animate-chat-message')
  expect(screen.getByRole('status', { name: 'Kenko BOT está digitando' })).toBeVisible()
  await act(async () => { await vi.advanceTimersByTimeAsync(1000) })
  expect(screen.getByText('Resposta da primeira conversa.')).toBeVisible()
  expect(screen.getAllByRole('article', { name: 'Mensagem do Kenko BOT' }).at(-1)).toHaveClass('motion-safe:animate-chat-message')
  await timedClick(within(list).getAllByRole('button', { name: /^Kenko BOT/ })[0])
  await timedClick(within(list).getAllByRole('button', { name: /^Kenko BOT/ })[1])
  await act(async () => { await vi.advanceTimersByTimeAsync(370) })
  for (const message of screen.getAllByRole('article', { name: 'Mensagem do Kenko BOT' })) {
    expect(message).not.toHaveClass('motion-safe:animate-chat-message')
  }
})

it.each([true, false])('mostra erro de data somente no formulário, com fields=%s, preservando os dados', async withFields => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] })
  const text = 'Data de nascimento inválida ou futura.'
  fakeApi(call => {
    if (call.path === '/conversations' && call.method === 'POST') return jsonResponse(conversation(0, patientForm, [greeting]), 201)
    if (call.path.endsWith('/interactions')) return jsonResponse({ error: {
      code: 'INVALID_BIRTH_DATE', message: text, fields: withFields ? { 'patient.birthDate': text } : undefined,
    } }, 400)
    return undefined
  })
  await startTimedConversation()
  fireEvent.change(screen.getByLabelText('Nome completo'), { target: { value: 'Ana Silva' } })
  fireEvent.change(screen.getByLabelText('Data de nascimento'), { target: { value: '2026-12-05' } })
  await timedClick(screen.getByRole('button', { name: 'Confirmar' }))
  await act(async () => { await vi.advanceTimersByTimeAsync(1000) })
  expect(screen.getAllByText(text)).toHaveLength(1)
  expect(screen.getByRole('form', { name: 'Dados do paciente' })).toContainElement(screen.getByText(text))
  expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  expect(screen.getByLabelText('Data de nascimento')).toHaveAttribute('aria-invalid', 'true')
  expect(screen.getByLabelText('Nome completo')).toHaveValue('Ana Silva')
  expect(screen.getByLabelText('Data de nascimento')).toHaveValue('2026-12-05')
  expect(screen.queryByRole('article', { name: 'Sua mensagem' })).not.toBeInTheDocument()
})

it('cria com agora desde o primeiro render e conserva resumos anteriores enquanto a lista nova não responde', async () => {
  let count = 0
  let finish: (response: Response) => void = () => { throw new Error('Lista não iniciada') }
  fakeApi(call => {
    if (call.path === '/conversations' && call.method === 'POST') {
      const state = conversation(0, menu, [greeting])
      return jsonResponse({ ...state, conversation: { ...state.conversation, id: `cv_${++count}` } }, 201)
    }
    if (call.path.startsWith('/conversations?ids=') && call.path.includes('cv_2')) return new Promise<Response>(resolve => { finish = resolve })
    return undefined
  })
  const user = renderShowcase()
  await startConversation(user)
  const list = screen.getByRole('complementary', { name: 'Conversas' })
  await within(list).findByText('15m')
  await user.click(screen.getByRole('button', { name: 'Nova Conversa' }))
  expect(within(list).getByRole('button', { name: 'Kenko BOT agora' })).toHaveAttribute('aria-current', 'true')
  expect(within(list).getByText('15m')).toBeVisible()
  expect(within(list).queryByText('Indisponível')).not.toBeInTheDocument()
  await act(async () => finish(jsonResponse(envelope([
    { id: 'cv_1', effectiveStatus: 'active', lastInteractionAt: greeting.sentAt },
    { id: 'cv_2', effectiveStatus: 'active', lastInteractionAt: '2026-11-10T12:15:00-03:00' },
  ]))))
  expect(within(list).getByRole('button', { name: 'Kenko BOT agora' })).toBeVisible()
})

it('ocultar conserva o horário restante até o novo resumo chegar e depois aplica a atualização', async () => {
  localStorage.setItem('kenko:showcase:v1:ids', JSON.stringify(['cv_1', 'cv_2']))
  localStorage.setItem('kenko:showcase:v1:selected', JSON.stringify('cv_1'))
  let finish: (response: Response) => void = () => { throw new Error('Lista não iniciada') }
  const calls = fakeApi(call => {
    if (call.path.startsWith('/conversations?ids=')) {
      if (call.path.includes('cv_1')) return jsonResponse(envelope([
        { id: 'cv_1', effectiveStatus: 'active', lastInteractionAt: greeting.sentAt },
        { id: 'cv_2', effectiveStatus: 'closed', lastInteractionAt: '2026-11-10T12:05:00-03:00' },
      ]))
      return new Promise<Response>(resolve => { finish = resolve })
    }
    return undefined
  })
  const user = renderShowcase()
  const list = screen.getByRole('complementary', { name: 'Conversas' })
  await within(list).findByText('10m')
  const writes = calls.filter(call => call.method !== 'GET').length
  await user.click(screen.getByRole('button', { name: 'Opções da conversa cv_1' }))
  await user.click(screen.getByRole('menuitem', { name: 'Ocultar conversa' }))
  expect(within(list).getByRole('button', { name: 'Kenko BOT Encerrada 10m' })).toBeVisible()
  expect(within(list).getAllByRole('listitem')).toHaveLength(1)
  expect(calls.filter(call => call.method !== 'GET')).toHaveLength(writes)
  await act(async () => finish(jsonResponse(envelope([
    { id: 'cv_2', effectiveStatus: 'closed', lastInteractionAt: '2026-11-10T12:05:00-03:00' },
  ], { evaluatedAt: '2026-11-10T12:16:00-03:00' }))))
  expect(await within(list).findByText('11m')).toBeVisible()
})

it('um resumo definitivo que omite o id ainda apresenta conversa indisponível', async () => {
  localStorage.setItem('kenko:showcase:v1:ids', JSON.stringify(['cv_1']))
  localStorage.setItem('kenko:showcase:v1:selected', JSON.stringify('cv_1'))
  fakeApi(call => call.path.startsWith('/conversations?ids=') ? jsonResponse(envelope([])) : undefined)
  renderShowcase()
  expect(await screen.findByText('Indisponível')).toBeVisible()
  expect(screen.getByText(/Esta conversa não existe mais na API/)).toBeVisible()
})
