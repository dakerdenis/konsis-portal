import api from './client'

export interface ClientImage {
  id: number
  image: string | null
  sort_order: number
}

export interface ClientPrice {
  quantity: number
  rental_hours: string | null
  discount_percent: string
  total_price: string
}
export interface ClientSpec {
  id: number
  name_az: string
  name_en: string
  value: string
  sort_order: number
}

export interface ClientNode {
  id: number
  kind: 'category' | 'service'
  position: number
  name_az: string
  name_en: string
  description_az: string
  description_en: string
  base_price: string
  currency: 'AZN' | 'USD' | 'EUR'
  pricing_mode: 'daily' | 'fixed'
  rental_period: 'hour' | 'day' | 'week' | 'month' | 'year'
  unit_code: string | null
  icon: string | null
  images: ClientImage[]
  specs: ClientSpec[]
  price: ClientPrice | null
  children: ClientNode[]
}

export async function fetchClientCatalog(): Promise<ClientNode[]> {
  const { data } = await api.get('/client/catalog/')
  return data
}

const CURRENCY_SYMBOLS: Record<string, string> = {
  AZN: '₼',
  USD: '$',
  EUR: '€',
}

export function currencySymbol(currency: string | null | undefined): string {
  if (!currency) return '₼'
  return CURRENCY_SYMBOLS[currency] || currency
}