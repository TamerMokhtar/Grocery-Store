/**
 * STRATEGY PATTERN
 * ----------------
 * Each discount rule is an interchangeable algorithm behind one interface.
 * The price calculator never needs `if (coupon === 'X') … else if …` – it just asks
 * the strategy "how much should I take off?". Adding a new rule = adding a new class.
 */
import type { PricedLine } from '../../types';
import { round2 } from '../../utils/money';

export interface DiscountStrategy {
  /** Human readable description, shown in the UI. */
  readonly label: string;
  /** Returns the discount amount (a positive number) for the given cart. */
  apply(subtotal: number, lines: readonly PricedLine[]): number;
}

export class NoDiscount implements DiscountStrategy {
  readonly label = 'No discount';
  apply(): number {
    return 0;
  }
}

export class PercentageDiscount implements DiscountStrategy {
  constructor(
    private readonly percent: number,
    readonly label = `${percent}% off`,
  ) {}

  apply(subtotal: number): number {
    return round2(subtotal * (this.percent / 100));
  }
}

export class FixedAmountDiscount implements DiscountStrategy {
  constructor(
    private readonly amount: number,
    readonly label = `$${amount} off`,
  ) {}

  apply(subtotal: number): number {
    // Never discount more than the cart is worth.
    return round2(Math.min(this.amount, subtotal));
  }
}

/** Percentage discount that only kicks in once the cart reaches a minimum. */
export class ThresholdDiscount implements DiscountStrategy {
  constructor(
    private readonly minimum: number,
    private readonly percent: number,
    readonly label = `${percent}% off orders over $${minimum}`,
  ) {}

  apply(subtotal: number): number {
    return subtotal >= this.minimum ? round2(subtotal * (this.percent / 100)) : 0;
  }
}
