import { useDeferredValue, useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { fetchCatalogTree, type CatalogNode } from '../api/catalog'
import ServiceDetailModal from './ServiceDetailModal'
import { countNodes, currencySymbol, filterTree, highlight, orderChildren, unitLabel } from './treeUtils'
import './CatalogPage.css'

interface RowProps {
  node: CatalogNode
  depth: number
  number: string
  query: string
  onOpen: (node: CatalogNode) => void
}

function CatalogViewRows({ node, depth, number, query, onOpen }: RowProps) {
  const { t, i18n } = useTranslation('manager')
  const name = i18n.language === 'az' ? node.name_az : node.name_en
  const nameParts = highlight(name, query)
  const isService = node.kind === 'service'
  const base = parseFloat(node.base_price)
  const ordered = orderChildren(node.children)

  const rowClass = isService
    ? 'catv-row catv-service'
    : depth === 0
      ? 'catv-row catv-cat catv-root'
      : 'catv-row catv-cat catv-sub'

  const periodLabel = t(`timeunit_${node.rental_period}`)

  return (
    <>
      <div
        className={`${rowClass}${isService ? ' catv-click' : ''}`}
        onClick={isService ? () => onOpen(node) : undefined}
      >
        <span className="catv-no">{number}</span>
        <span className="catv-name" style={{ paddingLeft: `${depth * 18}px` }}>
          {nameParts.map((p, i) =>
            typeof p === 'string' ? p : <mark key={i} className="catv-hl">{p.hl}</mark>,
          )}
          {isService && node.via_contractor && (
            <span className="catv-tag">contractor</span>
          )}
        </span>
        <span className="catv-qty">
          {isService ? '1' : ''}
        </span>
        <span className="catv-unit">
          {isService && node.unit_code ? unitLabel(node, i18n.language) : ''}
        </span>
        <span className="catv-factor">
          {isService ? node.default_factor : ''}
        </span>
        <span className="catv-time">
          {isService ? periodLabel : ''}
        </span>
        <span className="catv-price">
          {isService ? `${base.toFixed(2)} ${currencySymbol(node.currency)}` : ''}
        </span>
      </div>
      {ordered.map((child, idx) => (
        <CatalogViewRows
          key={child.id}
          node={child}
          depth={depth + 1}
          number={`${number}.${idx + 1}`}
          query={query}
          onOpen={onOpen}
        />
      ))}
    </>
  )
}

export default function CatalogPage() {
  const { t } = useTranslation('manager')
  const [tree, setTree] = useState<CatalogNode[]>([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState<CatalogNode | null>(null)
  const [query, setQuery] = useState('')
  const deferredQuery = useDeferredValue(query)

  useEffect(() => {
    fetchCatalogTree()
      .then(setTree)
      .finally(() => setLoading(false))
  }, [])

  const stats = useMemo(() => countNodes(tree), [tree])
  const filtered = useMemo(
    () => filterTree(tree, deferredQuery),
    [tree, deferredQuery],
  )

  return (
    <div className="catalog-page">
      <div className="page-head">
        <div>
          <h1 className="page-title">{t('catalogViewTitle')}</h1>
          <p className="page-sub">{t('catalogViewSubtitle')}</p>
        </div>
      </div>

      <div className="catalog-stats">
        <div className="catalog-stat">
          <span className="catalog-stat-value">{stats.categories}</span>
          <span className="catalog-stat-label">{t('statCategories')}</span>
        </div>
        <div className="catalog-stat">
          <span className="catalog-stat-value">{stats.services}</span>
          <span className="catalog-stat-label">{t('statServices')}</span>
        </div>
      </div>

      <div className="catalog-search">
        <input
          type="search"
          value={query}
          placeholder={t('searchPlaceholder')}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      {loading ? (
        <div className="catalog-empty">{t('loading')}</div>
      ) : filtered.length === 0 ? (
        <div className="catalog-empty">{t('nothingFound')}</div>
      ) : (
        <div className="catv-table">
          <div className="catv-row catv-head">
            <span className="catv-no">{t('colNo')}</span>
            <span className="catv-name">{t('colName')}</span>
            <span className="catv-qty">{t('colQty')}</span>
            <span className="catv-unit">{t('colUnit')}</span>
            <span className="catv-factor">{t('colFactor')}</span>
            <span className="catv-time">{t('colTime')}</span>
            <span className="catv-price">{t('colPrice')}</span>
          </div>
          {filtered.map((node, idx) => (
            <CatalogViewRows
              key={node.id}
              node={node}
              depth={0}
              number={`${idx + 1}`}
              query={deferredQuery}
              onOpen={setSelected}
            />
          ))}
        </div>
      )}

      {selected && (
        <ServiceDetailModal node={selected} onClose={() => setSelected(null)} />
      )}
    </div>
  )
}
