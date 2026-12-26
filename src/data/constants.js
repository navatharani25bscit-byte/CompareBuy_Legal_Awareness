// CompareBuy application constant
export const CATEGORIES = [
  { id: 'groceries', label: 'Groceries', color: '#0d9488', icon: 'ShoppingBasket' },
  { id: 'electronics', label: 'Electronics', color: '#4f46e5', icon: 'Laptop' },
  { id: 'home', label: 'Home & Kitchen', color: '#d97706', icon: 'House' },
  { id: 'clothing', label: 'Clothing', color: '#db2777', icon: 'Shirt' },
  { id: 'beauty', label: 'Health & Beauty', color: '#0891b2', icon: 'HeartPulse' },
  { id: 'furniture', label: 'Furniture', color: '#92400e', icon: 'Armchair' },
  { id: 'sports', label: 'Sports & Outdoors', color: '#16a34a', icon: 'Dumbbell' },
  { id: 'books', label: 'Books & Media', color: '#7c3aed', icon: 'BookOpen' },
  { id: 'automotive', label: 'Automotive', color: '#475569', icon: 'Car' },
  { id: 'services', label: 'Services', color: '#2563eb', icon: 'Wrench' },
  { id: 'other', label: 'Other', color: '#64748b', icon: 'Package' }
];

export const CATEGORY_MAP = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));

export const UNITS = [
  { id: 'unit', label: 'Each (unit)', base: 'each', factor: 1 },
  { id: 'kg', label: 'Kilogram (kg)', base: 'kg', factor: 1 },
  { id: 'g', label: 'Gram (g)', base: 'kg', factor: 0.001 },
  { id: 'L', label: 'Litre (L)', base: 'L', factor: 1 },
  { id: 'ml', label: 'Millilitre (ml)', base: 'L', factor: 0.001 },
  { id: 'm', label: 'Metre (m)', base: 'm', factor: 1 },
  { id: 'cm', label: 'Centimetre (cm)', base: 'm', factor: 0.01 },
  { id: 'pack', label: 'Pack', base: 'pack', factor: 1 },
  { id: 'box', label: 'Box', base: 'box', factor: 1 }
];

export const UNIT_MAP = Object.fromEntries(UNITS.map((u) => [u.id, u]));

export const PAYMENT_METHODS = [
  'Card',
  'Cash',
  'UPI / Digital wallet',
  'Bank transfer',
  'Credit / BNPL',
  'Other'
];

export const ISSUE_TYPES = [
  'Damaged on arrival',
  'Wrong or missing item',
  'Not as advertised',
  'Overcharged / hidden fee',
  'Defective product',
  'Refund or return refused',
  'Warranty not honoured',
  'Delivery delay',
  'Other'
];

export const CURRENCIES = [
  { code: 'USD', symbol: '$', label: 'US Dollar' },
  { code: 'INR', symbol: '₹', label: 'Indian Rupee' },
  { code: 'EUR', symbol: '€', label: 'Euro' },
  { code: 'GBP', symbol: '£', label: 'British Pound' },
  { code: 'CAD', symbol: 'C$', label: 'Canadian Dollar' },
  { code: 'AUD', symbol: 'A$', label: 'Australian Dollar' }
];

export const CURRENCY_MAP = Object.fromEntries(CURRENCIES.map((c) => [c.code, c]));

export const JURISDICTIONS = [
  { id: 'us', label: 'United States', short: 'US' },
  { id: 'in', label: 'India', short: 'IN' },
  { id: 'eu', label: 'European Union', short: 'EU' },
  { id: 'uk', label: 'United Kingdom', short: 'UK' },
  { id: 'global', label: 'International', short: 'Global' }
];

export const ISSUE_COLORS = {
  'Damaged on arrival': '#dc2626',
  'Wrong or missing item': '#ea580c',
  'Not as advertised': '#d97706',
  'Overcharged / hidden fee': '#b91c1c',
  'Defective product': '#dc2626',
  'Refund or return refused': '#7c3aed',
  'Warranty not honoured': '#4f46e5',
  'Delivery delay': '#0891b2',
  Other: '#64748b'
};
