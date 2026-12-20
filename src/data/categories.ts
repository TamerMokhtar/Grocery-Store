import type { Category } from '../types';

export interface CategoryMeta {
  emoji: string;
  /** Soft background tint used behind product emoji. */
  tint: string;
  blurb: string;
}

export const categoryMeta: Record<Category, CategoryMeta> = {
  Fruits: { emoji: '🍎', tint: '#ffe3e0', blurb: 'Sun-ripened & sweet' },
  Vegetables: { emoji: '🥦', tint: '#dff3df', blurb: 'Crisp from the farm' },
  Dairy: { emoji: '🥛', tint: '#e6f0fb', blurb: 'Creamy & fresh' },
  Bakery: { emoji: '🥐', tint: '#fdebd0', blurb: 'Baked this morning' },
  'Meat & Fish': { emoji: '🥩', tint: '#fbdede', blurb: 'Quality cuts' },
  Beverages: { emoji: '🧃', tint: '#fff1c9', blurb: 'Sip & refresh' },
  Snacks: { emoji: '🍫', tint: '#eadcf5', blurb: 'Treat yourself' },
  Pantry: { emoji: '🥫', tint: '#e8efcf', blurb: 'Kitchen staples' },
};

export const categories = Object.keys(categoryMeta) as Category[];
