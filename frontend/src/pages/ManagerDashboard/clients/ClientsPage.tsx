import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import {
  fetchClients,
  deleteClient,
  type ClientListItem,
} from '../api/clients'
import CreateClientModal from './CreateClientModal'
import './ClientsPage.css'

function accessInfo(c: ClientListItem, unlimitedLabel: string, expiredLabel: string, daysLabel: (n: number) => string) {
  if (c.is_unlimited) return { text: unlimitedLabel, cls: 'unlimited' }
  if (!c.access_until) return { text: '—', cls: '' }
  if (c.access_expired) return { text: expiredLabel, cls: 'expired' }
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const end = new Date(c.access_until)
  const days = Math.ceil((end.getTime() - today.getTime()) / 86400000)
  return { text: daysLabel(days), cls: days <= 3 ? 'soon' : 'ok' }
}

export default function ClientsPage() {
  const { t } = useTranslation('manager')
  const navigate = useNavigate()
  const [clients, setClients] = useState<ClientListItem[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreate, setShowCreate] = useState(false)

  const load = async () => {
    setLoading(true)
    try {
      setClients(await fetchClients())
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const handleDelete = async (id: number, email: string) => {
    if (!confirm(t('confirmDelete', { email }))) return
    await deleteClient(id)
    load()
  }

  return (
    <div className="clients-page">
      <div className="page-head">
        <div>
          <h1 className="page-title">{t('clientsTitle')}</h1>
          <p className="page-sub">{t('clientsSubtitle')}</p>
        </div>
        <button className="btn-primary" onClick={() => setShowCreate(true)}>
          + {t('addClient')}
        </button>
      </div>

      {loading ? (
        <div className="clients-empty">{t('loading')}</div>
      ) : clients.length === 0 ? (
        <div className="clients-empty">{t('noClients')}</div>
      ) : (
        <div className="clients-table-wrap">
          <table className="clients-table">
            <thead>
              <tr>
                <th>{t('fieldEmail')}</th>
                <th>{t('fieldCompany')}</th>
                <th>{t('fieldContact')}</th>
                <th>{t('accessCol')}</th>
                <th>{t('statusCol')}</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {clients.map((c) => (
                <tr key={c.id}>
                  <td className="cell-email">{c.email}</td>
                  <td>{c.company_name || '—'}</td>
                  <td>{c.contact_person || '—'}</td>
                  <td>
                    {(() => {
                      const info = accessInfo(
                        c,
                        t('unlimitedShort'),
                        t('expiredLabel'),
                        (n) => t('daysLeft', { count: n })
                      )
                      return <span className={`access-badge ${info.cls}`}>{info.text}</span>
                    })()}
                  </td>
                  <td>
                    <span className={c.is_active ? 'badge active' : 'badge'}>
                      {c.is_active ? t('statusActive') : t('statusInactive')}
                    </span>
                  </td>
                  <td className="cell-actions">
                    <button
                      className="link-edit"
                      onClick={() => navigate(`/manager/clients/${c.id}`)}
                    >
                      {t('open')}
                    </button>
                    <button
                      className="link-danger"
                      onClick={() => handleDelete(c.id, c.email)}
                    >
                      {t('delete')}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showCreate && (
        <CreateClientModal
          onClose={() => setShowCreate(false)}
          onCreated={load}
        />
      )}
    </div>
  )
}