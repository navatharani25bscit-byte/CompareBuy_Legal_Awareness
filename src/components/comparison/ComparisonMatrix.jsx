import { formatMoney, formatNumber, formatPercent } from '../../utils/format.js';
import ProductImage from '../ui/ProductImage.jsx';

export default function ComparisonMatrix({ items, currency, baseUnit }) {
  const unitLabel = baseUnit === 'each' ? 'each' : baseUnit;

  return (
    <div className="table-scroll">
      <table className="data-table">
        <thead>
          <tr>
            <th>Rank / Product</th>
            <th className="num">Net qty</th>
            <th className="num">Subtotal</th>
            <th className="num">Disc + Tax</th>
            <th className="num">Total</th>
            <th className="num">Price / {unitLabel}</th>
            <th className="num">vs Best</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item, index) => (
            <tr key={item.id} className={index === 0 ? 'row-best' : ''}>
              <td>
                <div className="table-product table-product-with-image">
                  <span className="rank-pill">{index + 1}</span>
                  <ProductImage productName={item.name} brand={item.brand} category={item.category} size={40} className="product-image-table" />
                  <div className="table-product-copy">
                    <span className="table-product-name">{item.name}</span>
                    <span className="table-product-meta">{item.brand ? `${item.brand} - ` : ''}{item.merchant}</span>
                  </div>
                </div>
              </td>
              <td className="num nowrap">{formatNumber(item.baseQuantity)} {unitLabel}</td>
              <td className="num nowrap">{formatMoney(item.subtotal, currency)}</td>
              <td className="num nowrap">−{formatMoney(item.discountAmount, currency)} / +{formatMoney(item.taxAmount, currency)}</td>
              <td className="num nowrap strong">{formatMoney(item.total, currency)}</td>
              <td className="num nowrap strong-accent">{formatMoney(item.normalizedUnitPrice, currency)}</td>
              <td className={`num nowrap ${item.vsBestPercent > 0 ? 'text-danger' : 'text-positive'}`}>
                {item.vsBestPercent === 0 ? 'Best' : formatPercent(item.vsBestPercent)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
