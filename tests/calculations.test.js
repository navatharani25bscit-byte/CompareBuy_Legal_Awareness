import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculatePurchase,
  computeAnalytics,
  compareProducts,
  filterByRange,
  round2
} from '../src/utils/calculations.js';
import {
  validatePurchase,
  validateProfile,
  validateCompareItem
} from '../src/utils/validation.js';
import { createSamplePurchases, createEmptyForm } from '../src/data/samplePurchases.js';

test('calculates discount before tax, adds shipping and derives normalized unit price', () => {
  const result = calculatePurchase({
    quantity: 2,
    unit: 'ml',
    amountPerUnit: 500,
    pricePerPack: 4,
    discountPercent: 10,
    taxPercent: 5,
    shippingFee: 1
  });
  assert.equal(result.subtotal, 8);
  assert.equal(result.discountAmount, 0.8);
  assert.equal(result.taxableAmount, 7.2);
  assert.equal(result.taxAmount, 0.36);
  assert.equal(result.total, 8.56);
  assert.equal(result.effectivePricePerPack, 4.28);
  assert.equal(result.baseQuantity, 1);
  assert.equal(result.baseUnit, 'L');
  assert.equal(result.normalizedUnitPrice, 8.56);
});

test('normalizes grams and millilitres correctly', () => {
  const grams = calculatePurchase({ quantity: 3, unit: 'g', amountPerUnit: 250, pricePerPack: 1.5 });
  assert.equal(grams.baseQuantity, 0.75);
  assert.equal(grams.baseUnit, 'kg');
  assert.equal(grams.normalizedUnitPrice, 6);

  const ml = calculatePurchase({ quantity: 1, unit: 'ml', amountPerUnit: 750, pricePerPack: 8.2, taxPercent: 5, shippingFee: 2.5 });
  assert.equal(ml.total, 11.11);
  assert.equal(ml.baseQuantity, 0.75);
  assert.equal(ml.normalizedUnitPrice, round2(11.11 / 0.75));
});

test('clamps invalid percentages and non-positive numbers safely', () => {
  const result = calculatePurchase({
    quantity: -3,
    unit: 'unknown',
    amountPerUnit: 0,
    pricePerPack: 'abc',
    discountPercent: 150,
    taxPercent: -20,
    shippingFee: -5
  });
  assert.equal(result.unit, 'unit');
  assert.equal(result.quantity, 0);
  assert.equal(result.amountPerUnit, 1);
  assert.equal(result.total, 0);
  assert.equal(result.discountPercent, 100);
  assert.equal(result.taxPercent, 0);
  assert.equal(result.shippingFee, 0);
});

test('compares offers and finds true best value by normalized unit price', () => {
  const offers = [
    { id: 'a', name: '500 g', quantity: 1, unit: 'g', amountPerUnit: 500, pricePerPack: 4, taxPercent: 0, discountPercent: 0, shippingFee: 0 },
    { id: 'b', name: '1 kg', quantity: 1, unit: 'kg', amountPerUnit: 1, pricePerPack: 7.2, taxPercent: 0, discountPercent: 0, shippingFee: 0 },
    { id: 'c', name: '2 kg', quantity: 1, unit: 'kg', amountPerUnit: 2, pricePerPack: 15, taxPercent: 0, discountPercent: 0, shippingFee: 0 }
  ];
  const comparison = compareProducts(offers);
  assert.equal(comparison.items[0].id, 'b');
  assert.equal(comparison.bestNormalized, 7.2);
  assert.equal(comparison.comparable, true);
  assert.equal(comparison.items[0].vsBestPercent, 0);
  assert.equal(comparison.items.find((i) => i.id === 'c').vsBestPercent, 4.17);
  assert.equal(comparison.items.find((i) => i.id === 'a').vsBestPercent, 11.11);
});

test('analytics totals match sum of individual calculations', () => {
  const purchases = createSamplePurchases();
  const stats = computeAnalytics(purchases);
  const expectedTotal = round2(purchases.reduce((sum, p) => sum + calculatePurchase(p).total, 0));
  assert.equal(stats.count, purchases.length);
  assert.equal(stats.totalSpend, expectedTotal);
  assert.equal(stats.totalSpend, round2(stats.totalSubtotal - stats.totalDiscount + stats.totalTax + stats.totalShipping));
  const shareSum = stats.categoryBreakdown.reduce((sum, c) => sum + c.share, 0);
  assert.ok(Math.abs(shareSum - 100) < 0.1);
});

test('date range filtering respects custom bounds', () => {
  const purchases = [
    { purchaseDate: '2026-01-05' },
    { purchaseDate: '2026-06-15' },
    { purchaseDate: '2026-12-20' }
  ];
  const result = filterByRange(purchases, 'custom', { from: '2026-02-01', to: '2026-09-30' });
  assert.equal(result.length, 1);
  assert.equal(result[0].purchaseDate, '2026-06-15');
});

test('form validation catches missing and out-of-range inputs', () => {
  const empty = createEmptyForm();
  const errors = validatePurchase(empty);
  assert.ok(errors.productName);
  assert.ok(errors.merchant);
  assert.ok(errors.pricePerPack);

  const invalid = { ...empty, productName: ' soap ', merchant: 'Shop', pricePerPack: '10', taxPercent: '150', discountPercent: '-1', quantity: '0', hasIssue: true, issueType: '' };
  const found = validatePurchase(invalid);
  assert.ok(found.taxPercent);
  assert.ok(found.discountPercent);
  assert.ok(found.quantity);
  assert.ok(found.issueType);

  const valid = { ...invalid, taxPercent: '5', discountPercent: '10', quantity: '2', issueType: 'Defective product' };
  assert.deepEqual(validatePurchase(valid), {});
});

test('profile and compare validation work correctly', () => {
  assert.ok(validateProfile({ name: '', email: 'bad-email' }).email);
  assert.deepEqual(validateProfile({ name: 'Alex', email: 'alex@example.com' }), {});
  assert.ok(validateCompareItem({ name: '', quantity: '0', amountPerUnit: '1', pricePerPack: '5' }).quantity);
  assert.deepEqual(validateCompareItem({ name: 'Item', quantity: '1', unit: 'kg', amountPerUnit: '1', pricePerPack: '5', taxPercent: '0' }), {});
});
