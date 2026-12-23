import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  fetchCatalogTree,
  fetchClientCatalogSettings,
  saveClientCatalogSettings,
  type CatalogNode,
  type ServiceSetting,
} from '../api/catalog'
import CatalogNodeRow from '../catalog/CatalogNodeRow'

interface Props {
  clientId: number
}

const HOURS_PER_DAY = 24

function collectDescendants(node: CatalogNode, acc: number[]) {
  acc.push(node.id)
  node.children.forEach((c) => collectDescendants(c, acc))
}

function serviceTotal(node: CatalogNode, s: ServiceSetting): number {
  const base = parseFloat(node.base_price)
  if (isNaN(base)) return 0
  const qty = s.quantity || 1
  const discount = parseFloat(s.discount_percent || '0') || 0
  const hours =
    s.rental_hours === '' || s.rental_hours === null
      ? HOURS_PER_DAY
      : parseFloat(s.rental_hours) || HOURS_PER_DAY
  const unitBase =
    node.pricing_mode === 'fixed' ? base : (base / HOURS_PER_DAY) * hours
  return (unitBase * qty * (100 - discount)) / 100
}

function flattenServices(nodes: CatalogNode[], acc: CatalogNode[]) {
  for (const n of nodes) {
    if (n.kind === 'service') acc.push(n)
    if (n.children.length) flattenServices(n.children, acc)
  }
}

const DEFAULT_SETTING: ServiceSetting = {
  discount_percent: '',
  quantity: 1,
  rental_hours: '',
}

export default function ClientCatalogTab({ clientId }: Props) {
  const { t } = useTranslation('manager')

  const [tree, setTree] = useState<CatalogNode[]>([])
  const [visible, setVisible] = useState<Set<number>>(new Set())
  const [services, setServices] = useState<Record<string, ServiceSetting>>({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    setLoading(true)
    Promise.all([
      fetchCatalogTree(),
      fetchClientCatalogSettings(clientId),
    ])
      .then(([treeData, settings]) => {
        setTree(treeData)
        setVisible(new Set(settings.visible_item_ids))
        // normalize: nulls -> '' for inputs
        const norm: Record<string, ServiceSetting> = {}
        for (const [id, s] of Object.entries(settings.services || {})) {
          norm[id] = {
            discount_percent: s.discount_percent ?? '',
            quantity: s.quantity ?? 1,
            rental_hours: s.rental_hours ?? '',
          }
        }
        setServices(norm)
      })
      .finally(() => setLoading(false))
  }, [clientId])

  const handleToggle = (node: CatalogNode, checked: boolean) => {
    const ids: number[] = []
    collectDescendants(node, ids)
    setVisible((prev) => {
      const next = new Set(prev)
      if (checked) ids.forEach((i) => next.add(i))
      else ids.forEach((i) => next.delete(i))
      return next
    })
    setSaved(false)
  }

  const updateSetting = (
    serviceId: number,
    patch: Partial<ServiceSetting>,
  ) => {
    setServices((prev) => ({
      ...prev,
      [String(serviceId)]: {
        ...DEFAULT_SETTING,
        ...prev[String(serviceId)],
        ...patch,
      },
    }))
    setSaved(false)
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      const clean: Record<string, ServiceSetting> = {}
      for (const [id, s] of Object.entries(services)) {
        if (!visible.has(Number(id))) continue
        clean[id] = {
          discount_percent:
            s.discount_percent === '' || isNaN(Number(s.discount_percent))
              ? '0'
              : s.discount_percent,
          quantity: s.quantity && s.quantity >= 1 ? s.quantity : 1,
          rental_hours:
            s.rental_hours === '' || s.rental_hours === null
              ? null
              : s.rental_hours,
        }
      }
      await saveClientCatalogSettings(clientId, {
        visible_item_ids: Array.from(visible),
        services: clean,
      })
      setSaved(true)
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div className="catalog-empty">{t('loading')}</div>

  const allServices: CatalogNode[] = []
  flattenServices(tree, allServices)

  const selectedServices = allServices.filter((n) => visible.has(n.id))
  const grandTotal = selectedServices.reduce((sum, n) => {
    const s = services[String(n.id)] ?? DEFAULT_SETTING
    return sum + serviceTotal(n, s)
  }, 0)

  return (
    <div>
      <div className="tab-toolbar">
        <p className="page-sub">{t('catalogSubtitle')}</p>
        <button className="btn-primary" onClick={handleSave} disabled={saving}>
          {saving ? t('saving') : saved ? t('savedLabel') : t('save')}
        </button>
      </div>

      <div className="catalog-tree">
        {tree.map((node) => (
          <CatalogNodeRow
            key={node.id}
            node={node}
            depth={0}
            visible={visible}
            services={services}
            onToggle={handleToggle}
            onUpdateSetting={updateSetting}
          />
        ))}
      </div>

      <div className="catalog-summary">
        <div className="cs-line">
          <span>{t('summarySelected')}</span>
          <span>{selectedServices.length}</span>
        </div>
        <div className="cs-total">
          <span>{t('summaryTotal')}</span>
          <span>{grandTotal.toFixed(2)} ₼</span>
        </div>
      </div>
    </div>
  )
}