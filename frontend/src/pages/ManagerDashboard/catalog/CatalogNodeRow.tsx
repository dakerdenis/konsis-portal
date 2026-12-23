import { useTranslation } from 'react-i18next'
import type { CatalogNode, ServiceSetting } from '../api/catalog'
import { currencySymbol, orderChildren, rowLevelClass } from './treeUtils'

interface Props {
  node: CatalogNode
  depth: number
  path?: string[]
  visible: Set<number>
  services: Record<string, ServiceSetting>
  onToggle: (node: CatalogNode, checked: boolean) => void
  onUpdateSetting: (serviceId: number, patch: Partial<ServiceSetting>) => void
}

const HOURS_PER_DAY = 24

export default function CatalogNodeRow({
  node,
  depth,
  path = [],
  visible,
  services,
  onToggle,
  onUpdateSetting,
}: Props) {
  const { t, i18n } = useTranslation('manager')
  const lang = i18n.language
  const name = lang === 'az' ? node.name_az : node.name_en

  const isChecked = visible.has(node.id)
  const isService = node.kind === 'service'

  const setting = services[String(node.id)] ?? {
    discount_percent: '',
    quantity: 1,
    rental_hours: '',
  }

  const base = parseFloat(node.base_price)
  const discount = parseFloat(setting.discount_percent || '0')
  const qty = setting.quantity || 1
  const hours =
    setting.rental_hours === '' || setting.rental_hours === null
      ? HOURS_PER_DAY
      : parseFloat(setting.rental_hours)

  const computeTotal = (): number | null => {
    if (isNaN(base)) return null
    const unitBase =
      node.pricing_mode === 'fixed' ? base : (base / HOURS_PER_DAY) * hours
    const d = isNaN(discount) ? 0 : discount
    return (unitBase * qty * (100 - d)) / 100
  }

  const total = isChecked ? computeTotal() : null

  return (
    <div className={`cat-node${depth === 0 ? ' is-root' : ''}`}>
      <div className={`cat-row ${rowLevelClass(node, depth)}`}>
        <label className="cat-check">
          <input
            type="checkbox"
            checked={isChecked}
            onChange={(e) => onToggle(node, e.target.checked)}
          />
          <span className="cat-name">
            {!isService && path.length > 0 && (
              <span className="cat-path">{path.join(' › ')} › </span>
            )}
            {name}
          </span>
        </label>

        {isService && (
          <div className="cat-pricing">
            <span className="cat-base">
              {base.toFixed(2)} {currencySymbol(node.currency)}
              {node.pricing_mode === 'daily' ? ` / ${t('perDay')}` : ''}
            </span>

            {isChecked && (
              <>
                {node.pricing_mode === 'daily' && (
                  <div className="cat-input-group">
                    <input
                      type="number"
                      min="0.5"
                      step="0.5"
                      value={setting.rental_hours ?? ''}
                      placeholder="24"
                      onChange={(e) =>
                        onUpdateSetting(node.id, { rental_hours: e.target.value })
                      }
                    />
                    <span>{t('hoursShort')}</span>
                  </div>
                )}

                <div className="cat-input-group">
                  <input
                    type="number"
                    min="1"
                    step="1"
                    value={setting.quantity ?? 1}
                    onChange={(e) =>
                      onUpdateSetting(node.id, {
                        quantity: parseInt(e.target.value) || 1,
                      })
                    }
                  />
                  <span>{t('qtyShort')}</span>
                </div>

                <div className="cat-input-group">
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="0.01"
                    value={setting.discount_percent ?? ''}
                    placeholder="0"
                    onChange={(e) =>
                      onUpdateSetting(node.id, {
                        discount_percent: e.target.value,
                      })
                    }
                  />
                  <span>%</span>
                </div>

                <span className="cat-final">
                  = {total !== null ? `${total.toFixed(2)} ${currencySymbol(node.currency)}` : '—'}
                </span>
              </>
            )}
          </div>
        )}
      </div>

      {node.children.length > 0 && (
        <div className="cat-children">
          {orderChildren(node.children).map((child) => (
            <CatalogNodeRow
              key={child.id}
              node={child}
              depth={depth + 1}
              path={depth === 0 ? [] : [...path, name]}
              visible={visible}
              services={services}
              onToggle={onToggle}
              onUpdateSetting={onUpdateSetting}
            />
          ))}
        </div>
      )}
    </div>
  )
}