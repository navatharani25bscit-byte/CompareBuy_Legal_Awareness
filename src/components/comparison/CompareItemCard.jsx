import { Pencil, Trash2, Award, Star, ShieldCheck } from 'lucide-react';
import Badge from '../ui/Badge.jsx';
import { formatMoney, formatNumber, formatPercent } from '../../utils/format.js';
import ProductImage from '../ui/ProductImage.jsx';

export default function CompareItemCard({ item, rank, isBestValue, currency, baseUnit, onEdit, onRemove }) {
  const unitLabel = baseUnit === 'each' ? 'each' : baseUnit;

  return (
    <article className={`compare-card ${isBestValue ? 'compare-card-best' : ''}`.trim()}>
      <div className="compare-card-head">
        <div className="compare-rank">#{rank}</div>
        <ProductImage productName={item.name} brand={item.brand} category={item.category} size={54} className="product-image-compare" />
        <div className="compare-card-title-wrap">
          <h3>{item.name}</h3>
          <span>{item.brand ? `${item.brand} - ` : ''}{item.merchant} - {formatNumber(item.baseQuantity)} {unitLabel}</span>
        </div>
        <div className="compare-card-actions">
          <button type="button" className="icon-btn" title="Edit option" aria-label={`Edit ${item.name}`} onClick={() => onEdit(item)}><Pencil size={15} /></button>
          <button type="button" className="icon-btn icon-btn-danger" title="Remove option" aria-label={`Remove ${item.name}`} onClick={() => onRemove(item.id)}><Trash2 size={15} /></button>
        </div>
      </div>
      <div className="compare-badges">
        {isBestValue ? <Badge tone="success" dot><Award size={12} /> Best value</Badge> : null}
        {item.badges?.includes('lowestTotal') ? <Badge tone="info">Lowest total</Badge> : null}
        {item.badges?.includes('bestWarranty') ? <Badge tone="purple"><ShieldCheck size={12} /> Best warranty</Badge> : null}
        {item.badges?.includes('bestRating') ? <Badge tone="warning"><Star size={12} /> Top rated</Badge> : null}
      </div>
      <div className="compare-metrics">
        <div className="compare-metric-primary">
          <span>Price per {unitLabel}</span>
          <strong>{formatMoney(item.normalizedUnitPrice, currency)}</strong>
          <small className={item.vsBestPercent > 0 ? 'text-danger' : 'text-positive'}>
            {item.vsBestPercent === 0 ? 'Lowest unit price' : `${formatPercent(item.vsBestPercent)} vs best`}
          </small>
        </div>
        <div className="compare-metric">
          <span>Total landed cost</span>
          <strong>{formatMoney(item.total, currency)}</strong>
        </div>
        <div className="compare-metric">
          <span>Pack price</span>
          <strong>{formatMoney(item.pricePerPack, currency)}</strong>
        </div>
        <div className="compare-metric">
          <span>Warranty</span>
          <strong>{item.warrantyMonths > 0 ? `${item.warrantyMonths} mo` : '—'}</strong>
        </div>
      </div>
    </article>
  );
}
