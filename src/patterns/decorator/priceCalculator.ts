/**
 * DECORATOR PATTERN
 * -----------------
 * A base calculator only knows the subtotal. Each decorator *wraps* another
 * calculator, calls it, then adds its own concern (discount, shipping, tax).
 *
 *   Tax( Shipping( Discount( Base ) ) )
 *
 * Because every layer shares the `PriceCalculator` interface, layers can be
 * stacked, re-ordered or omitted without touching the others.
 */
import type { PriceBreakdown, PricedLine } from '../../types';
import { round2 } from '../../utils/money';
import type { DiscountStrategy } from '../strategy/discountStrategies';

export interface PriceCalculator {
  calculate(lines: readonly PricedLine[]): PriceBreakdown;
}

export class BaseCalculator implements PriceCalculator {
  calculate(lines: readonly PricedLine[]): PriceBreakdown {
    const subtotal = round2(lines.reduce((sum, l) => sum + l.lineTotal, 0));
    return { subtotal, discount: 0, shipping: 0, tax: 0, total: subtotal };
  }
}

abstract class CalculatorDecorator implements PriceCalculator {
  constructor(protected readonly inner: PriceCalculator) {}
  abstract calculate(lines: readonly PricedLine[]): PriceBreakdown;
}

export class DiscountDecorator extends CalculatorDecorator {
  constructor(
    inner: PriceCalculator,
    private readonly strategy: DiscountStrategy,
  ) {
    super(inner);
  }

  calculate(lines: readonly PricedLine[]): PriceBreakdown {
    const base = this.inner.calculate(lines);
    const discount = this.strategy.apply(base.subtotal, lines);
    return { ...base, discount: round2(base.discount + discount), total: round2(base.total - discount) };
  }
}

export class ShippingDecorator extends CalculatorDecorator {
  constructor(
    inner: PriceCalculator,
    private readonly freeOver = 50,
    private readonly flatRate = 4.99,
  ) {
    super(inner);
  }

  calculate(lines: readonly PricedLine[]): PriceBreakdown {
    const base = this.inner.calculate(lines);
    const isEmpty = lines.length === 0;
    const free = base.subtotal - base.discount >= this.freeOver;
    const shipping = isEmpty || free ? 0 : this.flatRate;
    return { ...base, shipping, total: round2(base.total + shipping) };
  }
}

export class TaxDecorator extends CalculatorDecorator {
  constructor(
    inner: PriceCalculator,
    private readonly rate = 0.08,
  ) {
    super(inner);
  }

  calculate(lines: readonly PricedLine[]): PriceBreakdown {
    const base = this.inner.calculate(lines);
    // Tax applies to goods after discounts, not to shipping.
    const tax = round2((base.subtotal - base.discount) * this.rate);
    return { ...base, tax, total: round2(base.total + tax) };
  }
}

export const FREE_SHIPPING_THRESHOLD = 50;
export const TAX_RATE = 0.08;

/** Composes the standard FreshCart pipeline for a given discount strategy. */
export function buildCalculator(strategy: DiscountStrategy): PriceCalculator {
  return new TaxDecorator(
    new ShippingDecorator(new DiscountDecorator(new BaseCalculator(), strategy), FREE_SHIPPING_THRESHOLD),
    TAX_RATE,
  );
}
