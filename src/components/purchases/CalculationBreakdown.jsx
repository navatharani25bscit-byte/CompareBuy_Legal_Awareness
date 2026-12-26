// CompareBuy calculation breakdown component
import { formatMoney } from '../../utils/format.js';
import { UNIT_MAP } from '../../data/constants.js';

export default function CalculationBreakdown({ calc, currency, compact = false }) {
  const baseLabel = UNIT_MAP[calc.unit]?.base === 'each' ? 'each' : UNIT_MAP[calc.unit]?.base;
  const items = [
    { label: 'Subtotal', value: formatMoney(calc.subtotal, currency) },
    { label: `Discount (${calc.discountPercent}%)`, value: `− ${formatMoney(calc.discountAmount, currency)}`, tone: 'positive' },
    { label: `Tax (${calc.taxPercent}%)`, value: formatMoney(calc.taxAmount, currency) },
    { label: 'Shipping', value: formatMoney(calc.shippingFee, currency) }
  ];

  return (
    <div className={`calc-breakdown ${compact ? 'calc-compact' : ''}`.trim()}>
      <dl className="calc-rows">
        {items.map((item) => (
          <div className="calc-row" key={item.label}>
            <dt>{item.label}</dt>
            <dd className={item.tone === 'positive' ? 'text-positive' : ''}>{item.value}</dd>
          </div>
        ))}
      </dl>
      <div className="calc-total">
        <span>Total landed cost</span>
        <strong>{formatMoney(calc.total, currency)}</strong>
      </div>
      <div className="calc-insights">
        <div>
          <span>Effective price / pack</span>
          <strong>{formatMoney(calc.effectivePricePerPack, currency)}</strong>
        </div>
        <div>
          <span>Price per {baseLabel}</span>
          <strong className="text-accent">{formatMoney(calc.normalizedUnitPrice, currency)}</strong>
        </div>
      </div>
      <p className="calc-note">
        Based on {calc.baseQuantity} {baseLabel} net quantity · Discount applied before tax.
      </p>
    </div>
  );
}
