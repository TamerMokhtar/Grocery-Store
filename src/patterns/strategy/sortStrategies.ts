/**
 * STRATEGY PATTERN (functional flavour)
 * -------------------------------------
 * In TypeScript a strategy can simply be a function. Here every sort option is a
 * comparator registered under a key; the selector picks one at runtime.
 */
import type { Product } from '../../types';
import { effectivePrice } from '../../utils/money';

export type SortKey = 'featured' | 'price-asc' | 'price-desc' | 'rating' | 'name' | 'discount';

export interface SortStrategy {
  label: string;
  compare: (a: Product, b: Product) => number;
}

export const sortStrategies: Record<SortKey, SortStrategy> = {
  featured: { label: 'Featured', compare: (a, b) => b.reviews - a.reviews },
  'price-asc': { label: 'Price: low to high', compare: (a, b) => effectivePrice(a) - effectivePrice(b) },
  'price-desc': { label: 'Price: high to low', compare: (a, b) => effectivePrice(b) - effectivePrice(a) },
  rating: { label: 'Top rated', compare: (a, b) => b.rating - a.rating },
  name: { label: 'Name A–Z', compare: (a, b) => a.name.localeCompare(b.name) },
  discount: { label: 'Biggest savings', compare: (a, b) => b.discountPercent - a.discountPercent },
};

export const sortOptions = Object.entries(sortStrategies).map(([key, s]) => ({
  key: key as SortKey,
  label: s.label,
}));
