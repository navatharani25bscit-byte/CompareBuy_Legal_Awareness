import { UNIT_MAP, CATEGORY_MAP } from '../data/constants.js';

export function round2(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return 0;
  return Math.round((number + Number.EPSILON) * 100) / 100;
}

export function toNumber(value, fallback = 0) {
  if (value === '' || value === null || value === undefined) return fallback;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export function calculatePurchase(input) {
  const quantity = Math.max(0, toNumber(input.quantity));
  const amountPerUnit = Math.max(0, toNumber(input.amountPerUnit, 1) || 1);
  const pricePerPack = Math.max(0, toNumber(input.pricePerPack));
  const discountPercent = Math.min(100, Math.max(0, toNumber(input.discountPercent)));
  const taxPercent = Math.min(100, Math.max(0, toNumber(input.taxPercent)));
  const shippingFee = Math.max(0, toNumber(input.shippingFee));

  const unit = UNIT_MAP[input.unit] ? input.unit : 'unit';
  const unitInfo = UNIT_MAP[unit];
  const baseQuantity = round2(quantity * amountPerUnit * unitInfo.factor);
  const subtotal = round2(quantity * pricePerPack);
  const discountAmount = round2(subtotal * (discountPercent / 100));
  const taxableAmount = round2(subtotal - discountAmount);
  const taxAmount = round2(taxableAmount * (taxPercent / 100));
  const total = round2(taxableAmount + taxAmount + shippingFee);
  const effectivePricePerPack = quantity > 0 ? round2(total / quantity) : 0;
  const normalizedUnitPrice = baseQuantity > 0 ? round2(total / baseQuantity) : 0;

  return {
    unit,
    baseUnit: unitInfo.base,
    quantity,
    amountPerUnit,
    baseQuantity,
    subtotal,
    discountPercent,
    discountAmount,
    taxableAmount,
    taxPercent,
    taxAmount,
    shippingFee,
    total,
    effectivePricePerPack,
    normalizedUnitPrice
  };
}

export function enrichPurchase(purchase) {
  return {
    ...purchase,
    ...calculatePurchase(purchase)
  };
}

export function filterByRange(purchases, range = 'all', custom = {}) {
  if (!range || range === 'all') return purchases;

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  let start = null;
  let end = null;

  if (range === '30d') {
    start = new Date(today);
    start.setDate(start.getDate() - 29);
  } else if (range === '90d') {
    start = new Date(today);
    start.setDate(start.getDate() - 89);
  } else if (range === 'year') {
    start = new Date(today.getFullYear(), 0, 1);
  } else if (range === 'custom') {
    if (custom.from) start = new Date(`${custom.from}T00:00:00`);
    if (custom.to) end = new Date(`${custom.to}T23:59:59`);
  }

  return purchases.filter((p) => {
    const date = new Date(`${p.purchaseDate}T12:00:00`);
    if (Number.isNaN(date.getTime())) return false;
    if (start && date < start) return false;
    if (end && date > end) return false;
    return true;
  });
}

export function computeAnalytics(rawPurchases) {
  const purchases = rawPurchases.map(enrichPurchase);
  const sum = (key) => round2(purchases.reduce((acc, p) => acc + p[key], 0));

  const totalSpend = sum('total');
  const totalSubtotal = sum('subtotal');
  const totalDiscount = sum('discountAmount');
  const totalTax = sum('taxAmount');
  const totalShipping = sum('shippingFee');
  const count = purchases.length;
  const issues = purchases.filter((p) => p.hasIssue);

  const categories = {};
  const merchants = {};
  const monthly = {};

  for (const p of purchases) {
    const category = CATEGORY_MAP[p.category]?.label || 'Other';
    categories[p.category] = categories[p.category] || {
      id: p.category,
      label: category,
      color: CATEGORY_MAP[p.category]?.color || '#64748b',
      amount: 0,
      count: 0
    };
    categories[p.category].amount = round2(categories[p.category].amount + p.total);
    categories[p.category].count += 1;

    const merchant = (p.merchant || 'Unknown').trim();
    merchants[merchant] = merchants[merchant] || { label: merchant, amount: 0, count: 0 };
    merchants[merchant].amount = round2(merchants[merchant].amount + p.total);
    merchants[merchant].count += 1;

    const monthKey = (p.purchaseDate || '').slice(0, 7);
    if (/^\d{4}-\d{2}$/.test(monthKey)) {
      monthly[monthKey] = monthly[monthKey] || { key: monthKey, amount: 0, count: 0 };
      monthly[monthKey].amount = round2(monthly[monthKey].amount + p.total);
      monthly[monthKey].count += 1;
    }
  }

  const categoryBreakdown = Object.values(categories)
    .map((c) => ({ ...c, share: totalSpend > 0 ? round2((c.amount / totalSpend) * 100) : 0 }))
    .sort((a, b) => b.amount - a.amount);

  const merchantBreakdown = Object.values(merchants)
    .sort((a, b) => b.amount - a.amount);

  const monthlySeries = Object.values(monthly).sort((a, b) => a.key.localeCompare(b.key));

  return {
    purchases,
    count,
    totalSpend,
    totalSubtotal,
    totalDiscount,
    totalTax,
    totalShipping,
    averagePurchase: count > 0 ? round2(totalSpend / count) : 0,
    largestPurchase: count > 0 ? Math.max(...purchases.map((p) => p.total)) : 0,
    issueCount: issues.length,
    issues,
    categoryBreakdown,
    merchantBreakdown,
    monthlySeries
  };
}

export function compareProducts(items) {
  const enriched = items.map(enrichPurchase);
  const comparable = enriched.filter((p) => p.baseUnit === enriched[0]?.baseUnit && p.normalizedUnitPrice > 0);
  const pool = comparable.length > 0 ? comparable : enriched.filter((p) => p.normalizedUnitPrice > 0);
  const bestNormalized = pool.length > 0 ? Math.min(...pool.map((p) => p.normalizedUnitPrice)) : 0;
  const bestTotal = enriched.length > 0 ? Math.min(...enriched.map((p) => p.total)) : 0;
  const bestWarranty = enriched.length > 0 ? Math.max(...enriched.map((p) => toNumber(p.warrantyMonths))) : 0;
  const bestRating = enriched.length > 0 ? Math.max(...enriched.map((p) => toNumber(p.rating))) : 0;

  const ranked = enriched
    .map((p) => ({
      ...p,
      vsBestPercent: bestNormalized > 0 ? round2(((p.normalizedUnitPrice - bestNormalized) / bestNormalized) * 100) : 0,
      savingsVsWorst: 0
    }))
    .sort((a, b) => a.normalizedUnitPrice - b.normalizedUnitPrice);

  const worstNormalized = ranked.length > 0 ? ranked[ranked.length - 1].normalizedUnitPrice : 0;
  for (const item of ranked) {
    item.savingsVsWorst = round2(worstNormalized - item.normalizedUnitPrice);
  }

  return {
    items: ranked,
    bestNormalized,
    bestTotal,
    bestWarranty,
    bestRating,
    baseUnit: comparable[0]?.baseUnit || enriched[0]?.baseUnit || 'each',
    comparable: comparable.length > 1
  };
}

export function formatMonthLabel(key) {
  const [year, month] = key.split('-').map(Number);
  if (!year || !month) return key;
  return new Date(year, month - 1, 1).toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
}
