import { describe, expect, it, vi } from 'vitest';
import { products } from '../data/products';
import type { PricedLine } from '../types';
import { effectivePrice, round2 } from '../utils/money';
import { CommandHistory, type Command } from './command/CommandHistory';
import { buildCalculator } from './decorator/priceCalculator';
import { createCoupon, isValidCoupon } from './factory/couponFactory';
import { createPaymentProcessor } from './factory/paymentFactory';
import { EventBus } from './observer/EventBus';
import { NoDiscount } from './strategy/discountStrategies';
import { sortStrategies } from './strategy/sortStrategies';
import { CheckoutFacade } from './facade/CheckoutFacade';

const line = (productIndex: number, quantity: number): PricedLine => {
  const product = products[productIndex];
  const unitPrice = effectivePrice(product);
  return { product, quantity, unitPrice, lineTotal: round2(unitPrice * quantity) };
};

const customer = { fullName: 'Ada Lovelace', email: 'ada@example.com', address: '1 Main St', city: 'London', zip: '12345' };

describe('Strategy + Factory: coupons', () => {
  it('maps codes (case-insensitively) to strategies and falls back to NoDiscount', () => {
    expect(isValidCoupon('fresh10')).toBe(true);
    expect(isValidCoupon('nope')).toBe(false);
    expect(createCoupon('nope')).toBeInstanceOf(NoDiscount);
    expect(createCoupon(null)).toBeInstanceOf(NoDiscount);
  });

  it('never discounts more than the subtotal', () => {
    expect(createCoupon('SAVE5').apply(3, [])).toBe(3);
  });

  it('threshold coupon only applies above its minimum', () => {
    const big = createCoupon('BIGBASKET');
    expect(big.apply(59, [])).toBe(0);
    expect(big.apply(100, [])).toBe(15);
  });
});

describe('Decorator: price calculator', () => {
  it('returns zeros for an empty cart (no shipping charged)', () => {
    expect(buildCalculator(new NoDiscount()).calculate([])).toEqual({
      subtotal: 0, discount: 0, shipping: 0, tax: 0, total: 0,
    });
  });

  it('adds flat shipping under the free-shipping threshold, plus tax', () => {
    const lines = [line(0, 2)]; // bananas
    const b = buildCalculator(new NoDiscount()).calculate(lines);
    expect(b.subtotal).toBe(2.58);
    expect(b.shipping).toBe(4.99);
    expect(b.tax).toBe(round2(2.58 * 0.08));
    expect(b.total).toBe(round2(b.subtotal + b.shipping + b.tax));
  });

  it('gives free shipping at $50 and applies discounts before tax', () => {
    const lines = [line(21, 4)]; // ribeye ×4 = $59.96
    const b = buildCalculator(createCoupon('FRESH10')).calculate(lines);
    expect(b.shipping).toBe(0);
    expect(b.discount).toBe(round2(b.subtotal * 0.1));
    expect(b.tax).toBe(round2((b.subtotal - b.discount) * 0.08));
    expect(b.total).toBe(round2(b.subtotal - b.discount + b.tax));
  });
});

describe('Command: undo / redo', () => {
  const makeCommand = (log: string[], name: string): Command => ({
    label: name,
    execute: () => log.push(`do ${name}`),
    undo: () => log.push(`undo ${name}`),
  });

  it('undoes and redoes in order and clears redo on a new action', () => {
    const log: string[] = [];
    const history = new CommandHistory();
    history.run(makeCommand(log, 'a'));
    history.run(makeCommand(log, 'b'));
    history.undo();
    expect(history.getSnapshot()).toMatchObject({ canUndo: true, canRedo: true, redoLabel: 'b' });
    history.redo();
    history.undo();
    history.run(makeCommand(log, 'c'));
    expect(history.getSnapshot().canRedo).toBe(false);
    expect(log).toEqual(['do a', 'do b', 'undo b', 'do b', 'undo b', 'do c']);
  });

  it('notifies subscribers with a new snapshot identity', () => {
    const history = new CommandHistory();
    const listener = vi.fn();
    const off = history.subscribe(listener);
    const before = history.getSnapshot();
    history.run(makeCommand([], 'x'));
    expect(listener).toHaveBeenCalledTimes(1);
    expect(history.getSnapshot()).not.toBe(before);
    off();
    history.undo();
    expect(listener).toHaveBeenCalledTimes(1);
  });
});

describe('Observer: EventBus', () => {
  it('delivers payloads and supports unsubscribe', () => {
    const bus = new EventBus<{ ping: { n: number } }>();
    const handler = vi.fn();
    const off = bus.on('ping', handler);
    bus.emit('ping', { n: 1 });
    off();
    bus.emit('ping', { n: 2 });
    expect(handler).toHaveBeenCalledTimes(1);
    expect(handler).toHaveBeenCalledWith({ n: 1 });
  });
});

describe('Strategy: sorting', () => {
  it('sorts by effective (discounted) price', () => {
    const sorted = [...products].sort(sortStrategies['price-asc'].compare);
    expect(effectivePrice(sorted[0])).toBeLessThanOrEqual(effectivePrice(sorted[1]));
  });
});

describe('Facade: checkout', () => {
  const events = new EventBus<any>();

  it('places an order, charging through the payment factory and emitting an event', async () => {
    const handler = vi.fn();
    events.on('order:placed', handler);
    const order = await new CheckoutFacade(events).placeOrder({
      customer,
      payment: { method: 'cod' },
      lines: [line(0, 2)],
      couponCode: 'save5',
    });
    expect(order.id).toMatch(/^GS-/);
    expect(order.couponCode).toBe('SAVE5');
    expect(order.lines[0]).toMatchObject({ name: 'Organic Bananas', quantity: 2 });
    expect(handler).toHaveBeenCalledWith({ orderId: order.id, total: order.breakdown.total });
  });

  it('rejects empty carts and over-stock quantities', async () => {
    const facade = new CheckoutFacade(events);
    await expect(facade.placeOrder({ customer, payment: { method: 'cod' }, lines: [], couponCode: null })).rejects.toThrow(
      'empty',
    );
    await expect(
      facade.placeOrder({ customer, payment: { method: 'cod' }, lines: [line(2, 999)], couponCode: null }),
    ).rejects.toThrow('left in stock');
  });

  it('surfaces payment failures from the card processor', async () => {
    await expect(createPaymentProcessor('card').pay(10, { cardNumber: '4000 0000 0000 0002' })).rejects.toThrow(
      'declined',
    );
    await expect(createPaymentProcessor('card').pay(10, { cardNumber: '123' })).rejects.toThrow('16 digits');
  });
});
