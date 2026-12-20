/**
 * FACTORY PATTERN
 * ---------------
 * Callers hand over a coupon *code* and get back the right DiscountStrategy.
 * They never `new` a concrete discount class themselves, so the mapping from
 * "what the user typed" to "which algorithm runs" lives in exactly one place.
 */
import {
  FixedAmountDiscount,
  NoDiscount,
  PercentageDiscount,
  ThresholdDiscount,
  type DiscountStrategy,
} from '../strategy/discountStrategies';

const registry: Record<string, () => DiscountStrategy> = {
  FRESH10: () => new PercentageDiscount(10, 'FRESH10 · 10% off everything'),
  SAVE5: () => new FixedAmountDiscount(5, 'SAVE5 · $5 off your order'),
  BIGBASKET: () => new ThresholdDiscount(60, 15, 'BIGBASKET · 15% off orders over $60'),
};

export const availableCouponCodes = Object.keys(registry);

export const normalizeCode = (code: string): string => code.trim().toUpperCase();

export const isValidCoupon = (code: string | null | undefined): boolean =>
  !!code && normalizeCode(code) in registry;

/** Returns a strategy for the code, or `NoDiscount` (Null Object pattern) when unknown / empty. */
export function createCoupon(code: string | null | undefined): DiscountStrategy {
  if (!code) return new NoDiscount();
  const build = registry[normalizeCode(code)];
  return build ? build() : new NoDiscount();
}
