import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '../../app/rootReducer';
import { buildCalculator } from '../../patterns/decorator/priceCalculator';
import { createCoupon, isValidCoupon } from '../../patterns/factory/couponFactory';
import type { PricedLine } from '../../types';
import { effectivePrice, round2 } from '../../utils/money';
import { selectProductEntities } from '../products/selectors';

export const selectCartItems = (state: RootState) => state.cart.items;
export const selectCouponCode = (state: RootState) => state.cart.couponCode;

/** Join cart quantities with product data -> lines with prices. */
export const selectCartLines = createSelector([selectCartItems, selectProductEntities], (items, entities) => {
  const lines: PricedLine[] = [];
  for (const [productId, quantity] of Object.entries(items)) {
    const product = entities[productId];
    if (!product) continue; // products not loaded yet (or removed from catalogue)
    const unitPrice = effectivePrice(product);
    lines.push({ product, quantity, unitPrice, lineTotal: round2(unitPrice * quantity) });
  }
  return lines;
});

export const selectCartCount = createSelector([selectCartItems], (items) =>
  Object.values(items).reduce((sum, qty) => sum + qty, 0),
);

export const selectActiveCoupon = createSelector([selectCouponCode], (code) =>
  isValidCoupon(code) ? createCoupon(code) : null,
);

/** Strategy (coupon) + Decorator (discount -> shipping -> tax) pipeline, memoized. */
export const selectPriceBreakdown = createSelector([selectCartLines, selectCouponCode], (lines, code) =>
  buildCalculator(createCoupon(code)).calculate(lines),
);

export const selectQuantityOf = (state: RootState, productId: string) => state.cart.items[productId] ?? 0;
