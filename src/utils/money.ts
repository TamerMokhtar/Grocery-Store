import type { Product } from '../types';

const formatter = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

export const formatCurrency = (value: number): string => formatter.format(value);

/** Round to cents. Always do money maths in cents-aware steps to avoid 0.1 + 0.2 surprises. */
export const round2 = (value: number): number => Math.round((value + Number.EPSILON) * 100) / 100;

/** The price a customer pays for one unit, after the product's own sale discount. */
export const effectivePrice = (product: Pick<Product, 'price' | 'discountPercent'>): number =>
  round2(product.price * (1 - product.discountPercent / 100));
