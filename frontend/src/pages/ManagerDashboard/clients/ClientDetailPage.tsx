import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { fetchClient, type ClientDetail } from '../api/clients'
import ClientProfileTab from './ClientProfileTab'
import ClientCatalogTab from './ClientCatalogTab'
import './ClientDetailPage.css'

type Tab = 'profile' | 'catalog'

export default function ClientDetailPage() {
  const { id } = useParams()
  const clientId = Number(id)
  const navigate = useNavigate()
  const { t } = useTranslation('manager')

  const [client, setClient] = useState<ClientDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState<Tab>('profile')

  const load = () => {
    setLoading(true)
    fetchClient(clientId)
      .then(setClient)
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    load()
  }, [clientId])

  if (loading) return <div className="catalog-empty">{t('loading')}</div>
  if (!client) return null

  return (
    <div className="client-detail">
      <button className="back-link" onClick={() => navigate('/manager/clients')}>
        ← {t('backToClients')}
      </button>

      <div className="client-detail-head">
        <h1 className="page-title">{client.email}</h1>
        {client.company_name && (
          <span className="client-company">{client.company_name}</span>
        )}
      </div>

      <div className="detail-tabs">
        <button
          className={tab === 'profile' ? 'active' : ''}
          onClick={() => setTab('profile')}
        >
          {t('tabProfile')}
        </button>
        <button
          className={tab === 'catalog' ? 'active' : ''}
          onClick={() => setTab('catalog')}
        >
          {t('tabCatalog')}
        </button>
      </div>

      <div className="detail-body">
        {tab === 'profile' ? (
          <ClientProfileTab client={client} onSaved={load} />
        ) : (
          <ClientCatalogTab clientId={clientId} />
        )}
      </div>
    </div>
  )
}