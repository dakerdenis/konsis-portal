import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { fetchClientCatalog, currencySymbol, type ClientNode } from '../../api/client-catalog'
import ClientServiceModal from './ClientServiceModal'
import './ClientCatalog.css'

function sumByCurrency(nodes: ClientNode[], acc: Record<string, number> = {}): Record<string, number> {
  for (const n of nodes) {
    if (n.kind === 'service' && n.price) {
      const v = parseFloat(n.price.total_price)
      if (!isNaN(v)) {
        const cur = n.currency || 'AZN'
        acc[cur] = (acc[cur] || 0) + v
      }
    }
    if (n.children.length) sumByCurrency(n.children, acc)
  }
  return acc
}

interface RowProps {
  node: ClientNode
  depth: number
  onOpen: (node: ClientNode) => void
}

function CatalogRow({ node, depth, onOpen }: RowProps) {
  const { i18n } = useTranslation()
  const name = i18n.language === 'az' ? node.name_az : node.name_en
  const isService = node.kind === 'service'

  return (
    <div className="cc-node">
      <div
        className={`cc-row ${isService ? 'is-service' : 'is-category'}`}
        style={{ paddingLeft: `${depth * 20 + 16}px` }}
        onClick={isService ? () => onOpen(node) : undefined}
      >
        <div className="cc-row-main">
          {node.icon && <img className="cc-icon" src={node.icon} alt="" />}
          <span className="cc-name">{name}</span>
        </div>
        {isService && node.price && (
          <span className="cc-price">{parseFloat(node.price.total_price).toFixed(2)} {currencySymbol(node.currency)}</span>
        )}
      </div>
      {node.children.length > 0 && (
        <div className="cc-children">
          {node.children.map((c) => (
            <CatalogRow key={c.id} node={c} depth={depth + 1} onOpen={onOpen} />
          ))}
        </div>
      )}
    </div>
  )
}

export default function ClientCatalogPage() {
  const { t } = useTranslation('client')
  const [tree, setTree] = useState<ClientNode[]>([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState<ClientNode | null>(null)

  useEffect(() => {
    fetchClientCatalog()
      .then(setTree)
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="c-page">
      <h1 className="c-page-title">{t('catalogTitle')}</h1>
      <p className="cc-sub">{t('catalogSubtitle')}</p>

      {loading ? (
        <div className="c-page-stub">{t('loading')}</div>
      ) : tree.length === 0 ? (
        <div className="c-page-stub">{t('noServices')}</div>
      ) : (
        <>
          <div className="cc-tree">
            {tree.map((node) => (
              <CatalogRow key={node.id} node={node} depth={0} onOpen={setSelected} />
            ))}
          </div>

          <div className="cc-summary">
            <span>{t('grandTotal')}</span>
            <span>
              {Object.entries(sumByCurrency(tree))
                .map(([cur, sum]) => `${sum.toFixed(2)} ${currencySymbol(cur)}`)
                .join('  +  ') || `0.00 ${currencySymbol('AZN')}`}
            </span>
          </div>
        </>
      )}

      {selected && (
        <ClientServiceModal node={selected} onClose={() => setSelected(null)} />
      )}
    </div>
  )
}