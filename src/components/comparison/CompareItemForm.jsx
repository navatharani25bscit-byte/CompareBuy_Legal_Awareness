import { useState, useEffect } from 'react';
import { Field, Input, Select } from '../ui/Field.jsx';
import Button from '../ui/Button.jsx';
import { UNITS } from '../../data/constants.js';
import { validateCompareItem } from '../../utils/validation.js';
import { useApp } from '../../context/AppContext.jsx';

function emptyItem() {
  return {
    name: '',
    merchant: '',
    quantity: '1',
    unit: 'unit',
    amountPerUnit: '1',
    pricePerPack: '',
    discountPercent: '0',
    taxPercent: '',
    shippingFee: '0',
    warrantyMonths: '0',
    rating: ''
  };
}

export default function CompareItemForm({ initial, onSubmit, onCancel, submitLabel = 'Add to comparison' }) {
  const { settings } = useApp();
  const [form, setForm] = useState(() => initial ? {
    name: initial.name || '',
    merchant: initial.merchant === '—' ? '' : (initial.merchant || ''),
    quantity: String(initial.quantity ?? 1),
    unit: initial.unit || 'unit',
    amountPerUnit: String(initial.amountPerUnit ?? 1),
    pricePerPack: String(initial.pricePerPack ?? ''),
    discountPercent: String(initial.discountPercent ?? 0),
    taxPercent: String(initial.taxPercent ?? settings.defaultTax ?? 0),
    shippingFee: String(initial.shippingFee ?? 0),
    warrantyMonths: String(initial.warrantyMonths ?? 0),
    rating: initial.rating === '' || initial.rating === null || initial.rating === undefined ? '' : String(initial.rating)
  } : { ...emptyItem(), taxPercent: String(settings.defaultTax ?? 0) });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setErrors({});
  }, [initial]);

  const setField = (key, value) => {
    setForm((current) => {
      const next = { ...current, [key]: value };
      if (key === 'unit' && value === 'unit') next.amountPerUnit = '1';
      return next;
    });
    if (errors[key]) setErrors((c) => ({ ...c, [key]: undefined }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const found = validateCompareItem(form);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    onSubmit({
      ...form,
      name: form.name.trim(),
      merchant: form.merchant.trim() || '—',
      productName: form.name.trim()
    });
  };

  return (
    <form className="compare-form" onSubmit={handleSubmit} noValidate>
      <div className="form-grid">
        <Field label="Product name" htmlFor="cmp-name" error={errors.name} required className="span-2">
          <Input id="cmp-name" placeholder="e.g. Olive Oil 1 L" value={form.name} onChange={(e) => setField('name', e.target.value)} error={errors.name} />
        </Field>
        <Field label="Store / brand" htmlFor="cmp-merchant">
          <Input id="cmp-merchant" placeholder="e.g. FreshMart" value={form.merchant} onChange={(e) => setField('merchant', e.target.value)} />
        </Field>
        <Field label="Quantity" htmlFor="cmp-qty" error={errors.quantity} required>
          <Input id="cmp-qty" type="number" min="0.01" step="any" inputMode="decimal" value={form.quantity} onChange={(e) => setField('quantity', e.target.value)} error={errors.quantity} />
        </Field>
        <Field label="Unit" htmlFor="cmp-unit" error={errors.unit}>
          <Select id="cmp-unit" value={form.unit} onChange={(e) => setField('unit', e.target.value)}>
            {UNITS.map((u) => <option key={u.id} value={u.id}>{u.label}</option>)}
          </Select>
        </Field>
        <Field label="Amount per unit" htmlFor="cmp-amount" error={errors.amountPerUnit} required>
          <Input id="cmp-amount" type="number" min="0.001" step="any" inputMode="decimal" disabled={form.unit === 'unit'} value={form.amountPerUnit} onChange={(e) => setField('amountPerUnit', e.target.value)} error={errors.amountPerUnit} />
        </Field>
        <Field label={`Price per pack (${settings.currency})`} htmlFor="cmp-price" error={errors.pricePerPack} required>
          <Input id="cmp-price" type="number" min="0.01" step="0.01" inputMode="decimal" value={form.pricePerPack} onChange={(e) => setField('pricePerPack', e.target.value)} error={errors.pricePerPack} />
        </Field>
        <Field label="Discount %" htmlFor="cmp-discount" error={errors.discountPercent}>
          <Input id="cmp-discount" type="number" min="0" max="100" step="0.01" inputMode="decimal" value={form.discountPercent} onChange={(e) => setField('discountPercent', e.target.value)} error={errors.discountPercent} />
        </Field>
        <Field label="Tax %" htmlFor="cmp-tax" error={errors.taxPercent}>
          <Input id="cmp-tax" type="number" min="0" max="100" step="0.01" inputMode="decimal" value={form.taxPercent} onChange={(e) => setField('taxPercent', e.target.value)} error={errors.taxPercent} />
        </Field>
        <Field label="Shipping" htmlFor="cmp-shipping" error={errors.shippingFee}>
          <Input id="cmp-shipping" type="number" min="0" step="0.01" inputMode="decimal" value={form.shippingFee} onChange={(e) => setField('shippingFee', e.target.value)} error={errors.shippingFee} />
        </Field>
        <Field label="Warranty (months)" htmlFor="cmp-warranty">
          <Input id="cmp-warranty" type="number" min="0" step="1" inputMode="numeric" value={form.warrantyMonths} onChange={(e) => setField('warrantyMonths', e.target.value)} />
        </Field>
        <Field label="Rating (1–5)" htmlFor="cmp-rating" error={errors.rating}>
          <Select id="cmp-rating" value={form.rating} onChange={(e) => setField('rating', e.target.value)} error={errors.rating}>
            <option value="">No rating</option>
            {[1, 2, 3, 4, 5].map((n) => <option key={n} value={String(n)}>{'★'.repeat(n)}</option>)}
          </Select>
        </Field>
      </div>
      <div className="form-actions">
        {onCancel ? <Button variant="ghost" onClick={onCancel}>Cancel</Button> : <span />}
        <Button type="submit" variant="primary">{submitLabel}</Button>
      </div>
    </form>
  );
}
