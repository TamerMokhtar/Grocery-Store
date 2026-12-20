/**
 * SELECTORS: derived state, memoized with Reselect (re-exported by RTK as createSelector).
 * A memoized selector only recomputes when its inputs change by reference, so
 * filtering/sorting 30 (or 30 000) products doesn't happen on every render.
 */
import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '../../app/rootReducer';
import { sortStrategies } from '../../patterns/strategy/sortStrategies';
import { effectivePrice } from '../../utils/money';
import { productsAdapter } from './productsSlice';

export const {
  selectAll: selectAllProducts,
  selectById: selectProductById,
  selectEntities: selectProductEntities,
} = productsAdapter.getSelectors((state: RootState) => state.products);

export const selectProductsStatus = (state: RootState) => state.products.status;
export const selectProductsError = (state: RootState) => state.products.error;
export const selectFilters = (state: RootState) => state.filters;

export const selectVisibleProducts = createSelector([selectAllProducts, selectFilters], (products, f) => {
  const query = f.search.trim().toLowerCase();
  const filtered = products.filter((p) => {
    if (f.category !== 'All' && p.category !== f.category) return false;
    if (f.organicOnly && !p.organic) return false;
    if (f.onSaleOnly && p.discountPercent === 0) return false;
    if (effectivePrice(p) > f.maxPrice) return false;
    if (query && !`${p.name} ${p.category}`.toLowerCase().includes(query)) return false;
    return true;
  });
  return filtered.sort(sortStrategies[f.sort].compare); // `filter` made a new array, safe to sort in place
});

export const selectDeals = createSelector([selectAllProducts], (products) =>
  products
    .filter((p) => p.discountPercent > 0)
    .sort((a, b) => b.discountPercent - a.discountPercent)
    .slice(0, 4),
);

export const selectTopRated = createSelector([selectAllProducts], (products) =>
  [...products].sort((a, b) => b.rating - a.rating || b.reviews - a.reviews).slice(0, 8),
);

export const selectRelatedProducts = createSelector(
  [selectAllProducts, (_: RootState, productId: string) => productId],
  (products, productId) => {
    const current = products.find((p) => p.id === productId);
    if (!current) return [];
    return products.filter((p) => p.category === current.category && p.id !== productId).slice(0, 4);
  },
);
