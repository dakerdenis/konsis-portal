import api from '../../../api/client'

export interface CatalogImage {
  id: number
  image: string | null
  sort_order: number
}

export interface CatalogLink {
  id: number
  link_type: 'basecamp' | 'google_docs' | 'google_sheets' | 'other'
  title: string
  url: string
  sort_order: number
}

export interface CatalogContractor {
  id: number
  name: string
  url: string
  note: string
  sort_order: number
}

export interface CatalogNode {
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
  unit_name_az: string | null
  unit_name_en: string | null
  default_factor: string
  via_contractor: boolean
  contractor_url: string
  note: string
  icon: string | null
  images: CatalogImage[]
  links: CatalogLink[]
  contractors: CatalogContractor[]
  specs: CatalogSpec[]
  children: CatalogNode[]
}

export interface ServiceSetting {
  discount_percent: string
  quantity: number
  rental_hours: string | null
  total_price?: string
}

export interface CatalogSettings {
  visible_item_ids: number[]
  services: Record<string, ServiceSetting>
}
export interface CatalogSpec {
  id: number
  name_az: string
  name_en: string
  value: string
  sort_order: number
}

export async function fetchCatalogTree(): Promise<CatalogNode[]> {
  const { data } = await api.get('/manager/catalog/tree/')
  return data
}

export async function fetchClientCatalogSettings(
  clientId: number,
): Promise<CatalogSettings> {
  const { data } = await api.get(
    `/manager/clients/${clientId}/catalog-settings/`,
  )
  return data
}

export async function saveClientCatalogSettings(
  clientId: number,
  payload: CatalogSettings,
) {
  const { data } = await api.post(
    `/manager/clients/${clientId}/catalog-settings/`,
    payload,
  )
  return data
}