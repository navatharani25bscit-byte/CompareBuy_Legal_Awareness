import { createSamplePurchases } from '../data/samplePurchases.js';
import { calculatePurchase } from '../utils/calculations.js';
import { CATEGORY_MAP, UNIT_MAP, CURRENCY_MAP, JURISDICTIONS } from '../data/constants.js';

const KEYS = {
  purchases: 'comparebuy.purchases.v1',
  profile: 'comparebuy.profile.v1',
  settings: 'comparebuy.settings.v1',
  compare: 'comparebuy.compare.v1',
  complaints: 'comparebuy.complaints.v1',
  checklist: 'comparebuy.checklist.v1',
  evidence: 'comparebuy.evidence.v1',
  wishlist: 'comparebuy.wishlist.v1',
  users: 'comparebuy.users.v1',
  session: 'comparebuy.session.v1',
  messages: 'comparebuy.messages.v1',
  seeded: 'comparebuy.seeded.v1'
};

export const DEFAULT_PROFILE = {
  name: 'Consumer',
  email: '',
  phone: '',
  city: '',
  jurisdiction: 'us'
};

export const DEFAULT_SETTINGS = {
  currency: 'USD',
  defaultTax: '0',
  defaultCategory: 'groceries',
  defaultUnit: 'unit',
  compactTables: false,
  theme: 'light',
  showSampleData: true
};

function safeParse(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function safeWrite(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function sanitizePurchase(item) {
  if (!item || typeof item !== 'object') return null;
  const productName = String(item.productName || '').trim();
  if (!productName) return null;
  const base = {
    id: String(item.id || `p-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`),
    productName,
    brand: String(item.brand || '').trim(),
    category: CATEGORY_MAP[item.category] ? item.category : 'other',
    merchant: String(item.merchant || 'Unknown').trim(),
    purchaseDate: /^\d{4}-\d{2}-\d{2}$/.test(item.purchaseDate) ? item.purchaseDate : '',
    quantity: Number(item.quantity) || 1,
    unit: UNIT_MAP[item.unit] ? item.unit : 'unit',
    amountPerUnit: Number(item.amountPerUnit) || 1,
    pricePerPack: Number(item.pricePerPack) || 0,
    discountPercent: Number(item.discountPercent) || 0,
    taxPercent: Number(item.taxPercent) || 0,
    shippingFee: Number(item.shippingFee) || 0,
    warrantyMonths: Number(item.warrantyMonths) || 0,
    paymentMethod: String(item.paymentMethod || 'Card'),
    rating: item.rating === '' || item.rating === null || item.rating === undefined ? '' : Number(item.rating),
    hasIssue: Boolean(item.hasIssue),
    issueType: String(item.issueType || ''),
    notes: String(item.notes || '')
  };
  return { ...base, ...calculatePurchase(base) };
}

export function normalizePurchases(list) {
  if (!Array.isArray(list)) return [];
  return list.map(sanitizePurchase).filter(Boolean);
}

export function loadPurchases() {
  const stored = safeParse(KEYS.purchases, null);
  if (Array.isArray(stored)) {
    return normalizePurchases(stored);
  }
  const seeded = safeParse(KEYS.seeded, false);
  if (!seeded && DEFAULT_SETTINGS.showSampleData) {
    const samples = createSamplePurchases();
    safeWrite(KEYS.purchases, samples);
    safeWrite(KEYS.seeded, true);
    return samples;
  }
  return [];
}

export function savePurchases(purchases) {
  return safeWrite(KEYS.purchases, purchases);
}

export function loadProfile() {
  const stored = safeParse(KEYS.profile, null);
  const base = stored && typeof stored === 'object' ? stored : {};
  return {
    ...DEFAULT_PROFILE,
    ...base,
    jurisdiction: JURISDICTIONS.some((j) => j.id === base.jurisdiction) ? base.jurisdiction : DEFAULT_PROFILE.jurisdiction
  };
}

export function saveProfile(profile) {
  return safeWrite(KEYS.profile, profile);
}

export function loadSettings() {
  const stored = safeParse(KEYS.settings, null);
  const base = stored && typeof stored === 'object' ? stored : {};
  return {
    ...DEFAULT_SETTINGS,
    ...base,
    currency: CURRENCY_MAP[base.currency] ? base.currency : DEFAULT_SETTINGS.currency,
    defaultCategory: CATEGORY_MAP[base.defaultCategory] ? base.defaultCategory : DEFAULT_SETTINGS.defaultCategory,
    defaultUnit: UNIT_MAP[base.defaultUnit] ? base.defaultUnit : DEFAULT_SETTINGS.defaultUnit,
    compactTables: Boolean(base.compactTables),
    theme: base.theme === 'dark' ? 'dark' : 'light'
  };
}

export function saveSettings(settings) {
  return safeWrite(KEYS.settings, settings);
}

export function loadCompareItems() {
  const stored = safeParse(KEYS.compare, []);
  if (!Array.isArray(stored)) return [];
  return stored.map((item) => {
    const clean = sanitizePurchase({ ...item, productName: item?.name || item?.productName, purchaseDate: '' });
    if (!clean) return null;
    return { ...clean, name: clean.productName, merchant: clean.merchant || '—' };
  }).filter(Boolean);
}

export function saveCompareItems(items) {
  return safeWrite(KEYS.compare, items);
}

export function loadComplaints() {
  const stored = safeParse(KEYS.complaints, []);
  return Array.isArray(stored) ? stored.filter((c) => c && typeof c === 'object' && c.id) : [];
}

export function saveComplaints(complaints) {
  return safeWrite(KEYS.complaints, complaints);
}

export function loadChecklist(key, defaultItems) {
  const stored = safeParse(key, null);
  return Array.isArray(stored) && stored.length === defaultItems.length ? stored.map(Boolean) : defaultItems.map(() => false);
}

export function saveChecklist(key, values) {
  return safeWrite(key, values);
}

export function loadWishlist() {
  const stored = safeParse(KEYS.wishlist, []);
  if (!Array.isArray(stored)) return [];
  return stored
    .filter((item) => item && typeof item === 'object' && item.id && String(item.name || '').trim())
    .map((item) => ({
      id: String(item.id),
      name: String(item.name).trim(),
      merchant: String(item.merchant || '').trim(),
      category: CATEGORY_MAP[item.category] ? item.category : 'other',
      targetPrice: Number.isFinite(Number(item.targetPrice)) ? Math.max(0, Number(item.targetPrice)) : 0,
      priority: ['low', 'medium', 'high'].includes(item.priority) ? item.priority : 'medium',
      notes: String(item.notes || '').trim(),
      purchased: Boolean(item.purchased),
      createdAt: String(item.createdAt || '')
    }));
}

export function saveWishlist(items) {
  return safeWrite(KEYS.wishlist, items);
}

export function loadMessages() {
  const stored = safeParse(KEYS.messages, []);
  return Array.isArray(stored) ? stored.filter((m) => m && typeof m === 'object' && m.id) : [];
}

export function saveMessages(messages) {
  return safeWrite(KEYS.messages, messages);
}

export function getStorageUsage() {
  try {
    let bytes = 0;
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const key = window.localStorage.key(i);
      if (key && key.startsWith('comparebuy.')) {
        bytes += (key.length + (window.localStorage.getItem(key) || '').length) * 2;
      }
    }
    return bytes;
  } catch {
    return 0;
  }
}

export function clearAllAppStorage() {
  try {
    const keys = [];
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const key = window.localStorage.key(i);
      if (key && key.startsWith('comparebuy.')) keys.push(key);
    }
    keys.forEach((key) => window.localStorage.removeItem(key));
    return true;
  } catch {
    return false;
  }
}

export const STORAGE_KEYS = KEYS;
