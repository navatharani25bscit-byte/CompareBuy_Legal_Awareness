import { CATEGORY_MAP, UNIT_MAP, ISSUE_TYPES, PAYMENT_METHODS } from '../data/constants.js';

function optionalNumber(value, fallback = 0) {
  if (value === '' || value === null || value === undefined) return fallback;
  return Number(value);
}

export function validatePurchase(form) {
  const errors = {};

  if (!form.productName || !String(form.productName).trim()) {
    errors.productName = 'Product name is required.';
  } else if (String(form.productName).trim().length > 120) {
    errors.productName = 'Keep the product name under 120 characters.';
  }

  if (!form.category || !CATEGORY_MAP[form.category]) {
    errors.category = 'Choose a valid category.';
  }

  if (!form.merchant || !String(form.merchant).trim()) {
    errors.merchant = 'Store or merchant name is required.';
  }

  if (!form.purchaseDate || !/^\d{4}-\d{2}-\d{2}$/.test(form.purchaseDate)) {
    errors.purchaseDate = 'Select a valid purchase date.';
  } else {
    const date = new Date(`${form.purchaseDate}T12:00:00`);
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    if (Number.isNaN(date.getTime())) {
      errors.purchaseDate = 'Select a valid purchase date.';
    } else if (date > tomorrow) {
      errors.purchaseDate = 'Purchase date cannot be in the future.';
    }
  }

  const quantity = Number(form.quantity);
  if (!form.quantity || !Number.isFinite(quantity) || quantity <= 0) {
    errors.quantity = 'Quantity must be greater than 0.';
  } else if (quantity > 100000) {
    errors.quantity = 'Quantity is unrealistically large.';
  }

  if (!UNIT_MAP[form.unit]) {
    errors.unit = 'Choose a valid unit.';
  }

  const amountPerUnit = Number(form.amountPerUnit);
  if (form.amountPerUnit === '' || !Number.isFinite(amountPerUnit) || amountPerUnit <= 0) {
    errors.amountPerUnit = 'Amount per unit must be greater than 0.';
  }

  const pricePerPack = Number(form.pricePerPack);
  if (form.pricePerPack === '' || !Number.isFinite(pricePerPack) || pricePerPack <= 0) {
    errors.pricePerPack = 'Price must be greater than 0.';
  } else if (pricePerPack > 10000000) {
    errors.pricePerPack = 'Price is too large.';
  }

  const discount = optionalNumber(form.discountPercent);
  if (!Number.isFinite(discount) || discount < 0 || discount > 100) {
    errors.discountPercent = 'Discount must be between 0 and 100.';
  }

  const tax = optionalNumber(form.taxPercent);
  if (!Number.isFinite(tax) || tax < 0 || tax > 100) {
    errors.taxPercent = 'Tax must be between 0 and 100.';
  }

  const shipping = optionalNumber(form.shippingFee);
  if (!Number.isFinite(shipping) || shipping < 0) {
    errors.shippingFee = 'Shipping fee cannot be negative.';
  }

  const warranty = optionalNumber(form.warrantyMonths);
  if (!Number.isFinite(warranty) || warranty < 0 || warranty > 1200) {
    errors.warrantyMonths = 'Warranty must be between 0 and 1200 months.';
  }

  const rating = form.rating === '' || form.rating === null || form.rating === undefined ? '' : Number(form.rating);
  if (rating !== '' && (!Number.isFinite(rating) || rating < 1 || rating > 5)) {
    errors.rating = 'Rating must be between 1 and 5.';
  }

  if (form.paymentMethod && !PAYMENT_METHODS.includes(form.paymentMethod)) {
    errors.paymentMethod = 'Select a valid payment method.';
  }

  if (form.hasIssue && !ISSUE_TYPES.includes(form.issueType)) {
    errors.issueType = 'Select the type of issue.';
  }

  return errors;
}

export function validateProfile(profile) {
  const errors = {};
  if (!profile.name || !String(profile.name).trim()) {
    errors.name = 'Display name is required.';
  }
  if (profile.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(profile.email).trim())) {
    errors.email = 'Enter a valid email address.';
  }
  if (profile.phone && !/^[+\d][\d\s()-]{5,20}$/.test(String(profile.phone).trim())) {
    errors.phone = 'Enter a valid phone number.';
  }
  return errors;
}

export function validateCompareItem(item) {
  const errors = {};
  if (!item.name || !String(item.name).trim()) errors.name = 'Enter a product name.';
  const quantity = Number(item.quantity);
  if (!item.quantity || !Number.isFinite(quantity) || quantity <= 0) errors.quantity = 'Must be > 0.';
  const amountPerUnit = Number(item.amountPerUnit);
  if (!item.amountPerUnit || !Number.isFinite(amountPerUnit) || amountPerUnit <= 0) errors.amountPerUnit = 'Must be > 0.';
  const pricePerPack = Number(item.pricePerPack);
  if (!item.pricePerPack || !Number.isFinite(pricePerPack) || pricePerPack <= 0) errors.pricePerPack = 'Must be > 0.';
  const discount = optionalNumber(item.discountPercent);
  if (!Number.isFinite(discount) || discount < 0 || discount > 100) errors.discountPercent = '0–100 only.';
  const tax = optionalNumber(item.taxPercent);
  if (!Number.isFinite(tax) || tax < 0 || tax > 100) errors.taxPercent = '0–100 only.';
  const shipping = optionalNumber(item.shippingFee);
  if (!Number.isFinite(shipping) || shipping < 0) errors.shippingFee = 'Cannot be negative.';
  return errors;
}
