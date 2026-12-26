// CompareBuy purchase table component
import { Eye, Pencil, Copy, Trash2, Scale, AlertTriangle } from 'lucide-react';
import { CATEGORY_MAP } from '../../data/constants.js';
import { formatDate, formatMoney, formatNumber } from '../../utils/format.js';
import ProductImage from '../ui/ProductImage.jsx';

export default function PurchaseTable({ purchases, currency, onView, onEdit, onCompare, onDuplicate, onDelete, compact = false }) {
  return (
    <div className="table-scroll">
      <table className={`data-table ${compact ? 'table-compact' : ''}`.trim()}>
        <thead>
          <tr>
            <th>Product</th>
            <th>Category</th>
            <th>Date</th>
            <th className="num">Net qty</th>
            <th className="num">Unit price</th>
            <th className="num">Total</th>
            <th className="actions-col">Actions</th>
          </tr>
        </thead>
        <tbody>
          {purchases.map((p) => {
            const cat = CATEGORY_MAP[p.category];
            const baseUnit = p.baseUnit === 'each' ? 'each' : p.baseUnit;
            return (
              <tr key={p.id}>
                <td>
                  <div className="table-product table-product-with-image">
                    <ProductImage productName={p.productName} brand={p.brand} category={p.category} size={44} className="product-image-table" />
                    <div className="table-product-copy">
                      <button type="button" className="table-product-name" onClick={() => onView(p)}>{p.productName}</button>
                      <span className="table-product-meta">{p.merchant}{p.brand ? ` - ${p.brand}` : ''}</span>
                      {p.hasIssue ? (
                        <span className="table-issue"><AlertTriangle size={12} /> {p.issueType || 'Issue reported'}</span>
                      ) : null}
                    </div>
                  </div>
                </td>
                <td><span className="cat-dot-label"><span className="cat-dot" style={{ background: cat?.color || '#64748b' }} />{cat?.label || 'Other'}</span></td>
                <td className="nowrap">{formatDate(p.purchaseDate)}</td>
                <td className="num nowrap">{formatNumber(p.baseQuantity)} {baseUnit}</td>
                <td className="num nowrap strong-accent">{formatMoney(p.normalizedUnitPrice, currency)}/{baseUnit}</td>
                <td className="num nowrap strong">{formatMoney(p.total, currency)}</td>
                <td>
                  <div className="row-actions">
                    <button type="button" className="icon-btn" title="View details" aria-label={`View ${p.productName}`} onClick={() => onView(p)}><Eye size={16} /></button>
                    <button type="button" className="icon-btn" title="Add to comparison" aria-label={`Compare ${p.productName}`} onClick={() => onCompare(p)}><Scale size={16} /></button>
                    <button type="button" className="icon-btn" title="Edit purchase" aria-label={`Edit ${p.productName}`} onClick={() => onEdit(p)}><Pencil size={16} /></button>
                    <button type="button" className="icon-btn" title="Duplicate purchase" aria-label={`Duplicate ${p.productName}`} onClick={() => onDuplicate(p)}><Copy size={16} /></button>
                    <button type="button" className="icon-btn icon-btn-danger" title="Delete purchase" aria-label={`Delete ${p.productName}`} onClick={() => onDelete(p)}><Trash2 size={16} /></button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
