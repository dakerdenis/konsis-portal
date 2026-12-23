import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { CatalogNode } from '../api/catalog'
import { currencySymbol } from './treeUtils'
import './ServiceDetailModal.css'

interface Props {
  node: CatalogNode
  onClose: () => void
}

const LINK_LABELS: Record<string, string> = {
  basecamp: 'Basecamp',
  google_docs: 'Google Docs',
  google_sheets: 'Google Sheets',
  other: 'Link',
}

export default function ServiceDetailModal({ node, onClose }: Props) {
  const { t, i18n } = useTranslation('manager')
  const lang = i18n.language
  const name = lang === 'az' ? node.name_az : node.name_en
  const description = lang === 'az' ? node.description_az : node.description_en
  const base = parseFloat(node.base_price)

  const [lightbox, setLightbox] = useState<string | null>(null)

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="sd-modal" onClick={(e) => e.stopPropagation()}>
        <div className="sd-head">
          <div className="sd-head-main">
            {node.icon ? (
              <img className="sd-icon" src={node.icon} alt="" />
            ) : (
              <div className="sd-icon sd-icon-empty">{name.charAt(0)}</div>
            )}
            <div>
              <h2 className="sd-title">{name}</h2>
              <span className="sd-pos">#{node.position}</span>
            </div>
          </div>
          <button className="sd-close" onClick={onClose}>✕</button>
        </div>

        <div className="sd-body">
          {description && (
            <div className="sd-block">
              <div className="sd-label">
                {t('sdDescription')}
                <span className="sd-vis sd-vis-public">{t('sdVisibleAll')}</span>
              </div>
              <div
                className="sd-text sd-rich"
                dangerouslySetInnerHTML={{ __html: description }}
              />
            </div>
          )}

          <div className="sd-price-banner">
            <span className="sd-price-banner-label">{t('sdPrice')}</span>
            <span className="sd-price-banner-value">
              {base.toFixed(2)} {currencySymbol(node.currency)}
              <span className="sd-price-banner-per"> / {t(`period_${node.rental_period}`)}</span>
            </span>
          </div>

          <div className="sd-block">
            <div className="sd-label">{t('sdParams')}</div>
            <div className="sd-specs">
              <div className="sd-spec-row">
                <span className="sd-spec-name">{t('colQty')}</span>
                <span className="sd-spec-value">1</span>
              </div>
              {node.unit_code && (
                <div className="sd-spec-row">
                  <span className="sd-spec-name">{t('colUnit')}</span>
                  <span className="sd-spec-value">{(lang === 'az' ? node.unit_name_az : node.unit_name_en) || node.unit_code}</span>
                </div>
              )}
              <div className="sd-spec-row">
                <span className="sd-spec-name">{t('colFactor')}</span>
                <span className="sd-spec-value">{node.default_factor}</span>
              </div>
              <div className="sd-spec-row">
                <span className="sd-spec-name">{t('colTime')}</span>
                <span className="sd-spec-value">{t(`timeunit_${node.rental_period}`)}</span>
              </div>
              <div className="sd-spec-row">
                <span className="sd-spec-name">{t('colPrice')}</span>
                <span className="sd-spec-value">{base.toFixed(2)} {currencySymbol(node.currency)}</span>
              </div>
            </div>
          </div>

          {node.contractors.length > 0 && (
            <div className="sd-block sd-contractor">
              <div className="sd-label">{t('sdContractor')}</div>
              <div className="sd-links">
                {node.contractors.map((c) => (
                  <div key={c.id} className="sd-contractor-item">
                    {c.url ? (
                      <a href={c.url} target="_blank" rel="noreferrer" className="sd-contractor-link">{c.name} ↗</a>
                    ) : (
                      <span className="sd-text">{c.name}</span>
                    )}
                    {c.note && <div className="sd-contractor-note">{c.note}</div>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {node.via_contractor && node.contractors.length === 0 && (
            <div className="sd-block sd-contractor">
              <div className="sd-label">{t('sdContractor')}</div>
              {node.contractor_url ? (
                <a href={node.contractor_url} target="_blank" rel="noreferrer" className="sd-contractor-link">{t('sdContractorLink')} ↗</a>
              ) : (
                <span className="sd-text">{t('sdContractorYes')}</span>
              )}
            </div>
          )}

          {node.note && (
            <div className="sd-block">
              <div className="sd-label sd-label-note">
                {t('sdNote')}
                <span className="sd-vis sd-vis-internal">{t('sdVisibleInternal')}</span>
              </div>
              <p className="sd-text">{node.note}</p>
            </div>
          )}

          {node.links.length > 0 && (
            <div className="sd-block">
              <div className="sd-label">{t('sdLinks')}</div>
              <div className="sd-links">
                {node.links.map((l) => (
                  <a key={l.id} href={l.url} target="_blank" rel="noreferrer" className="sd-link-btn"><span className="sd-link-type">{LINK_LABELS[l.link_type] ?? 'Link'}</span>{l.title} ↗</a>
                ))}
              </div>
            </div>
          )}

          <div className="sd-block">
            <div className="sd-label">{t('sdImages')}</div>
            {node.images.length > 0 ? (
              <div className="sd-images">
                {node.images.map((img) =>
                  img.image ? (
                    <img
                      key={img.id}
                      src={img.image}
                      alt=""
                      onClick={() => setLightbox(img.image)}
                    />
                  ) : null
                )}
              </div>
            ) : (
              <span className="sd-empty-note">{t('sdNoImages')}</span>
            )}
          </div>
        </div>
      </div>

      {lightbox && (
        <div className="sd-lightbox" onClick={(e) => { e.stopPropagation(); setLightbox(null) }}>
          <img src={lightbox} alt="" onClick={(e) => e.stopPropagation()} />
          <button className="sd-lightbox-close" onClick={() => setLightbox(null)}>✕</button>
        </div>
      )}
    </div>
  )
}