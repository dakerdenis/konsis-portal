import api from '../../../api/client'

export interface ClientListItem {
  id: number
  email: string
  company_name: string
  contact_person: string
  phone: string
  is_active: boolean
  access_until: string | null
  is_unlimited: boolean
  access_expired: boolean
  created_at: string
}

export interface CreateClientPayload {
  email: string
  password: string
  company_name?: string
  contact_person?: string
  phone?: string
  access_until?: string | null
  is_unlimited?: boolean
}

export async function fetchClients(): Promise<ClientListItem[]> {
  const { data } = await api.get('/manager/clients/')
  return data
}

export async function createClient(payload: CreateClientPayload) {
  const { data } = await api.post('/manager/clients/', payload)
  return data
}

export async function deleteClient(id: number) {
  await api.delete(`/manager/clients/${id}/`)
}
export interface ClientDetail {
  id: number
  email: string
  company_name: string
  contact_person: string
  phone: string
  is_active: boolean
  access_until: string | null
  is_unlimited: boolean
  access_expired: boolean
  created_at: string
}

export interface UpdateClientPayload {
  company_name?: string
  contact_person?: string
  phone?: string
  is_active?: boolean
  access_until?: string | null
  is_unlimited?: boolean
}

export async function fetchClient(id: number): Promise<ClientDetail> {
  const { data } = await api.get(`/manager/clients/${id}/`)
  return data
}

export async function updateClient(id: number, payload: UpdateClientPayload) {
  const { data } = await api.patch(`/manager/clients/${id}/`, payload)
  return data
}