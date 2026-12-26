// CompareBuy purchase form component
import { useEffect, useMemo, useState } from 'react';
import { Save, RotateCcw, PlusCircle, AlertCircle } from 'lucide-react';
import { Field, Input, Select, Textarea, Checkbox } from '../ui/Field.jsx';
import Button from '../ui/Button.jsx';
import CalculationBreakdown from './CalculationBreakdown.jsx';
import {
  CATEGORIES, UNITS, PAYMENT_METHODS, ISSUE_TYPES
} from '../../data/constants.js';
import { createEmptyForm } from '../../data/samplePurchases.js';
import { calculatePurchase } from '../../utils/calculations.js';
import { validatePurchase } from '../../utils/validation.js';
import { useApp } from '../../context/AppContext.jsx';
import { formatMoney } from '../../utils/format.js';

export default function PurchaseForm() {
  const { editPurchase, settings, addPurchase, updatePurchase, navigate, notify } = useApp();
  const [form, setForm] = useState(() => createEmptyForm(settings));
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (editPurchase) {
      setForm({
        productName: editPurchase.productName || '',
        brand: editPurchase.brand || '',
        category: editPurchase.category || 'other',
        merchant: editPurchase.merchant || '',
        purchaseDate: editPurchase.purchaseDate || '',
        quantity: String(editPurchase.quantity ?? 1),
        unit: editPurchase.unit || 'unit',
        amountPerUnit: String(editPurchase.amountPerUnit ?? 1),
        pricePerPack: String(editPurchase.pricePerPack ?? ''),
        discountPercent: String(editPurchase.discountPercent ?? 0),
        taxPercent: String(editPurchase.taxPercent ?? 0),
        shippingFee: String(editPurchase.shippingFee ?? 0),
        warrantyMonths: String(editPurchase.warrantyMonths ?? 0),
        paymentMethod: editPurchase.paymentMethod || 'Card',
        rating: editPurchase.rating === '' || editPurchase.rating === null || editPurchase.rating === undefined ? '' : String(editPurchase.rating),
        hasIssue: Boolean(editPurchase.hasIssue),
        issueType: editPurchase.issueType || '',
        notes: editPurchase.notes || ''
      });
    } else {
      setForm(createEmptyForm(settings));
    }
    setErrors({});
    setSubmitted(false);
  }, [editPurchase, settings.defaultTax]);

  const calc = useMemo(() => calculatePurchase(form), [form]);
  const currency = settings.currency;
  const isEditing = Boolean(editPurchase);

  const setField = (name, value) => {
    setForm((current) => {
      const next = { ...current, [name]: value };
      if (name === 'unit' && value === 'unit') next.amountPerUnit = '1';
      return next;
    });
    if (errors[name]) setErrors((current) => ({ ...current, [name]: undefined }));
  };

  const handleSubmit = (event, addAnother = false) => {
    event.preventDefault();
    const found = validatePurchase(form);
    setErrors(found);
    setSubmitted(true);
    if (Object.keys(found).length > 0) {
      notify('Please fix the highlighted fields.', 'error');
      const first = document.querySelector('.input-invalid');
      if (first) first.focus();
      return;
    }

    const payload = {
      ...form,
      productName: form.productName.trim(),
      brand: form.brand.trim(),
      merchant: form.merchant.trim(),
      notes: form.notes.trim()
    };

    if (isEditing) {
      updatePurchase(editPurchase.id, payload);
      navigate('history');
      return;
    }

    addPurchase(payload);
    if (addAnother) {
      setForm(createEmptyForm(settings));
      setErrors({});
      setSubmitted(false);
    } else {
      navigate('history');
    }
  };

  const handleReset = () => {
    setForm(createEmptyForm(settings));
    setErrors({});
    setSubmitted(false);
    if (isEditing) navigate('add');
  };

  return (
    <form className="purchase-form-layout" onSubmit={(e) => handleSubmit(e, false)} noValidate>
      <div className="purchase-form-main">
        <section className="card">
          <div className="form-section-head">
            <span className="step-pill">1</span>
            <div>
              <h2>Product & seller details</h2>
              <p>Identify what you bought and from whom.</p>
            </div>
          </div>
          <div className="form-grid">
            <Field label="Product name" htmlFor="productName" error={errors.productName} required className="span-2">
              <Input
                id="productName"
                placeholder="e.g. Extra Virgin Olive Oil"
                value={form.productName}
                onChange={(e) => setField('productName', e.target.value)}
                error={errors.productName}
                maxLength={120}
              />
            </Field>
            <Field label="Brand / model" htmlFor="brand" hint="Optional">
              <Input
                id="brand"
                placeholder="e.g. Nature Press"
                value={form.brand}
                onChange={(e) => setField('brand', e.target.value)}
              />
            </Field>
            <Field label="Category" htmlFor="category" error={errors.category} required>
              <Select
                id="category"
                value={form.category}
                onChange={(e) => setField('category', e.target.value)}
                error={errors.category}
              >
                {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
              </Select>
            </Field>
            <Field label="Store / merchant" htmlFor="merchant" error={errors.merchant} required>
              <Input
                id="merchant"
                placeholder="e.g. FreshMart"
                value={form.merchant}
                onChange={(e) => setField('merchant', e.target.value)}
                error={errors.merchant}
              />
            </Field>
            <Field label="Purchase date" htmlFor="purchaseDate" error={errors.purchaseDate} required>
              <Input
                id="purchaseDate"
                type="date"
                value={form.purchaseDate}
                onChange={(e) => setField('purchaseDate', e.target.value)}
                error={errors.purchaseDate}
                max={new Date().toISOString().slice(0, 10)}
              />
            </Field>
          </div>
        </section>

        <section className="card">
          <div className="form-section-head">
            <span className="step-pill">2</span>
            <div>
              <h2>Quantity & price</h2>
              <p>Net pack size powers accurate per-unit comparison.</p>
            </div>
          </div>
          <div className="form-grid">
            <Field label="Quantity (packs/items)" htmlFor="quantity" error={errors.quantity} required>
              <Input
                id="quantity"
                type="number"
                min="0.01"
                step="any"
                inputMode="decimal"
                value={form.quantity}
                onChange={(e) => setField('quantity', e.target.value)}
                error={errors.quantity}
              />
            </Field>
            <Field label="Unit of measure" htmlFor="unit" error={errors.unit} required>
              <Select id="unit" value={form.unit} onChange={(e) => setField('unit', e.target.value)} error={errors.unit}>
                {UNITS.map((u) => <option key={u.id} value={u.id}>{u.label}</option>)}
              </Select>
            </Field>
            <Field
              label="Amount per unit"
              htmlFor="amountPerUnit"
              error={errors.amountPerUnit}
              hint={form.unit === 'unit' ? '1 for single items' : `Net size of one ${form.unit} pack`}
              required
            >
              <Input
                id="amountPerUnit"
                type="number"
                min="0.001"
                step="any"
                inputMode="decimal"
                disabled={form.unit === 'unit'}
                value={form.amountPerUnit}
                onChange={(e) => setField('amountPerUnit', e.target.value)}
                error={errors.amountPerUnit}
              />
            </Field>
            <Field label={`Price per pack (${currency})`} htmlFor="pricePerPack" error={errors.pricePerPack} required>
              <Input
                id="pricePerPack"
                type="number"
                min="0.01"
                step="0.01"
                inputMode="decimal"
                placeholder="0.00"
                value={form.pricePerPack}
                onChange={(e) => setField('pricePerPack', e.target.value)}
                error={errors.pricePerPack}
              />
            </Field>
            <Field label="Discount %" htmlFor="discountPercent" error={errors.discountPercent}>
              <Input
                id="discountPercent"
                type="number"
                min="0"
                max="100"
                step="0.01"
                inputMode="decimal"
                value={form.discountPercent}
                onChange={(e) => setField('discountPercent', e.target.value)}
                error={errors.discountPercent}
              />
            </Field>
            <Field label="Tax %" htmlFor="taxPercent" error={errors.taxPercent}>
              <Input
                id="taxPercent"
                type="number"
                min="0"
                max="100"
                step="0.01"
                inputMode="decimal"
                value={form.taxPercent}
                onChange={(e) => setField('taxPercent', e.target.value)}
                error={errors.taxPercent}
              />
            </Field>
            <Field label={`Shipping fee (${currency})`} htmlFor="shippingFee" error={errors.shippingFee}>
              <Input
                id="shippingFee"
                type="number"
                min="0"
                step="0.01"
                inputMode="decimal"
                value={form.shippingFee}
                onChange={(e) => setField('shippingFee', e.target.value)}
                error={errors.shippingFee}
              />
            </Field>
          </div>
        </section>

        <section className="card">
          <div className="form-section-head">
            <span className="step-pill">3</span>
            <div>
              <h2>Protection, payment & issues</h2>
              <p>Warranty and issue data help with rights and complaints later.</p>
            </div>
          </div>
          <div className="form-grid">
            <Field label="Warranty (months)" htmlFor="warrantyMonths" error={errors.warrantyMonths}>
              <Input
                id="warrantyMonths"
                type="number"
                min="0"
                max="1200"
                step="1"
                inputMode="numeric"
                value={form.warrantyMonths}
                onChange={(e) => setField('warrantyMonths', e.target.value)}
                error={errors.warrantyMonths}
              />
            </Field>
            <Field label="Payment method" htmlFor="paymentMethod" error={errors.paymentMethod}>
              <Select
                id="paymentMethod"
                value={form.paymentMethod}
                onChange={(e) => setField('paymentMethod', e.target.value)}
                error={errors.paymentMethod}
              >
                {PAYMENT_METHODS.map((pm) => <option key={pm} value={pm}>{pm}</option>)}
              </Select>
            </Field>
            <Field label="Your rating (1–5)" htmlFor="rating" error={errors.rating} hint="Optional">
              <Select id="rating" value={form.rating} onChange={(e) => setField('rating', e.target.value)} error={errors.rating}>
                <option value="">No rating</option>
                {[1, 2, 3, 4, 5].map((n) => <option key={n} value={String(n)}>{'★'.repeat(n)} ({n}/5)</option>)}
              </Select>
            </Field>
            <div className="span-2">
              <Checkbox
                id="hasIssue"
                label="I have an issue with this purchase"
                description="Flag it to track disputes and open complaint guidance"
                checked={form.hasIssue}
                onChange={(e) => setField('hasIssue', e.target.checked)}
              />
            </div>
            {form.hasIssue ? (
              <Field label="Issue type" htmlFor="issueType" error={errors.issueType} required className="span-2">
                <Select
                  id="issueType"
                  value={form.issueType}
                  onChange={(e) => setField('issueType', e.target.value)}
                  error={errors.issueType}
                >
                  <option value="">Select the issue...</option>
                  {ISSUE_TYPES.map((issue) => <option key={issue} value={issue}>{issue}</option>)}
                </Select>
              </Field>
            ) : null}
            <Field label="Notes / receipt reference" htmlFor="notes" className="span-2">
              <Textarea
                id="notes"
                rows={3}
                placeholder="Return deadline, order number, seller response..."
                value={form.notes}
                onChange={(e) => setField('notes', e.target.value)}
              />
            </Field>
          </div>
        </section>

        {submitted && Object.keys(errors).length > 0 ? (
          <div className="form-alert" role="alert">
            <AlertCircle size={18} />
            <span>Please correct {Object.keys(errors).length} field{Object.keys(errors).length === 1 ? '' : 's'} before saving.</span>
          </div>
        ) : null}

        <div className="form-actions">
          <Button type="button" variant="ghost" icon={RotateCcw} onClick={handleReset}>
            {isEditing ? 'Cancel edit' : 'Reset form'}
          </Button>
          <div className="form-actions-right">
            {!isEditing ? (
              <Button type="button" variant="secondary" icon={PlusCircle} onClick={(e) => handleSubmit(e, true)}>
                Save & add another
              </Button>
            ) : null}
            <Button type="submit" variant="primary" icon={Save}>
              {isEditing ? 'Update purchase' : 'Save purchase'}
            </Button>
          </div>
        </div>
      </div>

      <aside className="purchase-form-aside">
        <div className="card sticky-card">
          <div className="live-header">
            <span className="live-dot" />
            <h2>Live calculation</h2>
          </div>
          <p className="live-subtitle">Updates automatically as you enter values.</p>
          <div className="live-preview-product">
            <strong>{form.productName.trim() || 'Your product'}</strong>
            <span>{form.merchant.trim() || 'Merchant not entered'}</span>
          </div>
          <CalculationBreakdown calc={calc} currency={currency} />
          <div className="live-compare-hint">
            <strong>Unit-price tip</strong>
            <p>
              Enter the net size per pack (e.g. 500 g, 1.5 L) so CompareBuy converts every item to
              {calc.baseUnit === 'each' ? ' a common price per each' : ` price per ${calc.baseUnit}`} for a fair comparison.
            </p>
          </div>
          <div className="live-total-badge">
            <span>Recorded total</span>
            <strong>{formatMoney(calc.total, currency)}</strong>
          </div>
        </div>
      </aside>
    </form>
  );
}
