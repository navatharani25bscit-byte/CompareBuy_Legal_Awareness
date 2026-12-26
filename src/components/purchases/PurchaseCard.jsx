// CompareBuy purchase card component
import { Eye, Pencil, Copy, Trash2, Scale, AlertTriangle } from 'lucide-react';
import { CATEGORY_MAP } from '../../data/constants.js';
import { formatDate, formatMoney, formatNumber } from '../../utils/format.js';
import ProductImage from '../ui/ProductImage.jsx';

export default function PurchaseCard({ purchase: p, currency, onView, onEdit, onCompare, onDuplicate, onDelete }) {
  const cat = CATEGORY_MAP[p.category];
  const baseUnit = p.baseUnit === 'each' ? 'each' : p.baseUnit;

  return (
    <article className="purchase-card">
      <div className="purchase-card-top">
        <div className="purchase-card-product">
          <ProductImage productName={p.productName} brand={p.brand} category={p.category} size={56} className="product-image-card" />
          <div>
            <button type="button" className="purchase-card-title" onClick={() => onView(p)}>{p.productName}</button>
            <span className="purchase-card-meta">{p.merchant}{p.brand ? ` - ${p.brand}` : ''}</span>
          </div>
        </div>
        <strong className="purchase-card-total">{formatMoney(p.total, currency)}</strong>
      </div>
      <div className="purchase-card-badges">
        <span className="mini-tag" style={{ '--tag-color': cat?.color || '#64748b' }}>{cat?.label || 'Other'}</span>
        <span className="mini-tag">{formatDate(p.purchaseDate)}</span>
        {p.hasIssue ? <span className="mini-tag mini-tag-danger"><AlertTriangle size={11} /> {p.issueType || 'Issue'}</span> : null}
      </div>
      <div className="purchase-card-stats">
        <div><span>Net quantity</span><strong>{formatNumber(p.baseQuantity)} {baseUnit}</strong></div>
        <div><span>Price / {baseUnit}</span><strong className="text-accent">{formatMoney(p.normalizedUnitPrice, currency)}</strong></div>
      </div>
      <div className="purchase-card-actions">
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => onView(p)}><Eye size={14} /> View</button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => onCompare(p)}><Scale size={14} /> Compare</button>
        <button type="button" className="icon-btn" title="Edit" aria-label={`Edit ${p.productName}`} onClick={() => onEdit(p)}><Pencil size={15} /></button>
        <button type="button" className="icon-btn" title="Duplicate" aria-label={`Duplicate ${p.productName}`} onClick={() => onDuplicate(p)}><Copy size={15} /></button>
        <button type="button" className="icon-btn icon-btn-danger" title="Delete" aria-label={`Delete ${p.productName}`} onClick={() => onDelete(p)}><Trash2 size={15} /></button>
      </div>
    </article>
  );
}
