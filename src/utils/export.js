import { CATEGORY_MAP, UNIT_MAP } from '../data/constants.js';
import { enrichPurchase } from './calculations.js';

function triggerDownload(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function csvCell(value) {
  const text = value === null || value === undefined ? '' : String(value);
  return `"${text.replace(/"/g, '""')}"`;
}

export function exportPurchasesCSV(purchases, currency = 'USD') {
  const headers = [
    'Date', 'Product', 'Brand', 'Category', 'Merchant', 'Quantity',
    'Unit', 'Amount per unit', 'Price per pack', 'Subtotal',
    'Discount %', 'Discount amount', 'Tax %', 'Tax amount',
    'Shipping', 'Total', 'Base quantity', 'Base unit',
    'Normalized unit price', 'Currency', 'Warranty (months)',
    'Rating', 'Has issue', 'Issue type', 'Payment method', 'Notes'
  ];
  const rows = purchases.map(enrichPurchase).map((p) => [
    p.purchaseDate,
    p.productName,
    p.brand,
    CATEGORY_MAP[p.category]?.label || p.category,
    p.merchant,
    p.quantity,
    p.unit,
    p.amountPerUnit,
    p.pricePerPack,
    p.subtotal,
    p.discountPercent,
    p.discountAmount,
    p.taxPercent,
    p.taxAmount,
    p.shippingFee,
    p.total,
    p.baseQuantity,
    p.baseUnit,
    p.normalizedUnitPrice,
    currency,
    p.warrantyMonths,
    p.rating,
    p.hasIssue ? 'Yes' : 'No',
    p.issueType,
    p.paymentMethod,
    p.notes
  ].map(csvCell).join(','));

  const csv = [headers.map(csvCell).join(','), ...rows].join('\r\n');
  triggerDownload(`\ufeff${csv}`, `comparebuy-purchases-${new Date().toISOString().slice(0, 10)}.csv`, 'text/csv;charset=utf-8;');
  return rows.length;
}

export function exportBackupJSON(payload) {
  const data = {
    app: 'CompareBuy - Legal Awareness',
    version: 1,
    exportedAt: new Date().toISOString(),
    ...payload
  };
  triggerDownload(JSON.stringify(data, null, 2), `comparebuy-backup-${new Date().toISOString().slice(0, 10)}.json`, 'application/json');
}

export function parseBackupJSON(text) {
  const parsed = JSON.parse(text);
  if (!parsed || typeof parsed !== 'object') throw new Error('Invalid backup file.');
  if (!Array.isArray(parsed.purchases)) throw new Error('Backup file has no purchases list.');
  return parsed;
}

export function exportTextFile(content, filename) {
  triggerDownload(content, filename, 'text/plain;charset=utf-8;');
}

export async function copyToClipboard(text) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return true;
  }
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  const copied = document.execCommand('copy');
  document.body.removeChild(textarea);
  return copied;
}

export function unitDisplay(purchase) {
  return `${purchase.quantity} × ${purchase.amountPerUnit} ${UNIT_MAP[purchase.unit]?.label.split(' ')[0] || purchase.unit}`;
}
