/**
 * FACADE PATTERN
 * --------------
 * Placing an order touches many subsystems: stock validation, the price calculator
 * pipeline, the payment factory, order creation, domain events. The UI should not
 * orchestrate all that. It calls one method – `placeOrder` – and gets an `Order`
 * back (or an Error with a friendly message).
 */
import type { CustomerInfo, Order, PricedLine } from '../../types';
import { effectivePrice } from '../../utils/money';
import { createCoupon, isValidCoupon, normalizeCode } from '../factory/couponFactory';
import { createPaymentProcessor, type PaymentMethodId } from '../factory/paymentFactory';
import { buildCalculator } from '../decorator/priceCalculator';
import type { AppEvents, EventBus } from '../observer/EventBus';

export interface CheckoutRequest {
  customer: CustomerInfo;
  payment: { method: PaymentMethodId; cardNumber?: string };
  lines: PricedLine[];
  couponCode: string | null;
}

export class CheckoutFacade {
  constructor(private readonly events: EventBus<AppEvents>) {}

  async placeOrder(request: CheckoutRequest): Promise<Order> {
    const { lines, couponCode, customer, payment } = request;

    // 1. Validate
    if (lines.length === 0) throw new Error('Your cart is empty.');
    const unavailable = lines.find((l) => l.quantity > l.product.stock);
    if (unavailable) throw new Error(`Only ${unavailable.product.stock} × ${unavailable.product.name} left in stock.`);

    // 2. Price (Strategy + Decorator, via Factory)
    const code = couponCode && isValidCoupon(couponCode) ? normalizeCode(couponCode) : null;
    const breakdown = buildCalculator(createCoupon(code)).calculate(lines);

    // 3. Charge (Factory + Strategy)
    const processor = createPaymentProcessor(payment.method);
    await processor.pay(breakdown.total, { cardNumber: payment.cardNumber });

    // 4. Create the order
    const order: Order = {
      id: `GS-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
      createdAt: new Date().toISOString(),
      customer,
      paymentLabel: processor.label,
      couponCode: code,
      breakdown,
      lines: lines.map((l) => ({
        productId: l.product.id,
        name: l.product.name,
        emoji: l.product.emoji,
        quantity: l.quantity,
        unitPrice: effectivePrice(l.product),
        lineTotal: l.lineTotal,
      })),
    };

    // 5. Tell the rest of the app (Observer)
    this.events.emit('order:placed', { orderId: order.id, total: breakdown.total });
    return order;
  }
}
