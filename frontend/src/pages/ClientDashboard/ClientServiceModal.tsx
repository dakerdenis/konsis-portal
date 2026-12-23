import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { currencySymbol, type ClientNode } from '../../api/client-catalog'

interface Props {
  node: ClientNode
  onClose: () => void
}

export default function ClientServiceModal({ node, onClose }: Props) {
  const { t, i18n } = useTranslation('client')
  const lang = i18n.language
  const name = lang === 'az' ? node.name_az : node.name_en
  const description = lang === 'az' ? node.description_az : node.description_en
  const [lightbox, setLightbox] = useState<string | null>(null)

  const price = node.price
  const base = parseFloat(node.base_price)
  const discount = price ? parseFloat(price.discount_percent) : 0
  const cur = currencySymbol(node.currency)

  return (
    <div className="cc-overlay" onClick={onClose}>
      <div className="cc-modal" onClick={(e) => e.stopPropagation()}>
        <div className="cc-modal-head">
          <div className="cc-modal-head-main">
            {node.icon ? (
              <img className="cc-modal-icon" src={node.icon} alt="" />
            ) : (
              <div className="cc-modal-icon cc-modal-icon-empty">{name.charAt(0)}</div>
            )}
            <h2 className="cc-modal-title">{name}</h2>
          </div>
          <button className="cc-modal-close" onClick={onClose}>✕</button>
        </div>

        <div className="cc-modal-body">
          {description && (
            <div className="cc-block">
              <div className="cc-label">{t('mDescription')}</div>
              <div className="cc-rich" dangerouslySetInnerHTML={{ __html: description }} />
            </div>
          )}

          {price && (
            <div className="cc-price-box">
              <div className="cc-price-breakdown">
                <div className="cc-price-row">
                  <span>{t('mBasePrice')}</span>
                  <span>{base.toFixed(2)} {cur} / {t(`period_${node.rental_period}`)}</span>
                </div>
                <div className="cc-price-row">
                  <span>{t('mQuantity')}</span>
                  <span>{price.quantity}</span>
                </div>
                {discount > 0 && (
                  <div className="cc-price-row cc-discount">
                    <span>{t('mDiscount')}</span>
                    <span>−{discount}%</span>
                  </div>
                )}
              </div>
              <div className="cc-price-total">
                <span>{t('mTotal')}</span>
                <span>{parseFloat(price.total_price).toFixed(2)} {cur}</span>
              </div>
            </div>
          )}

          {node.specs.length > 0 && (
            <div className="cc-block">
              <div className="cc-label">{t('mSpecs')}</div>
              <div className="cc-specs">
                {node.specs.map((s) => (
                  <div key={s.id} className="cc-spec-row">
                    <span className="cc-spec-name">{lang === 'az' ? s.name_az : s.name_en}</span>
                    <span className="cc-spec-value">{s.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {node.images.length > 0 && (
            <div className="cc-block">
              <div className="cc-label">{t('mImages')}</div>
              <div className="cc-images">
                {node.images.map((img) =>
                  img.image ? (
                    <img key={img.id} src={img.image} alt="" onClick={() => setLightbox(img.image)} />
                  ) : null
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {lightbox && (
        <div className="cc-lightbox" onClick={(e) => { e.stopPropagation(); setLightbox(null) }}>
          <img src={lightbox} alt="" onClick={(e) => e.stopPropagation()} />
          <button className="cc-lightbox-close" onClick={() => setLightbox(null)}>✕</button>
        </div>
      )}
    </div>
  )
}