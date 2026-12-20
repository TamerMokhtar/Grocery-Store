/**
 * FACTORY PATTERN (+ Strategy)
 * ----------------------------
 * `createPaymentProcessor('card')` returns an object that satisfies `PaymentProcessor`.
 * The checkout facade only talks to the interface, so adding Apple Pay later means
 * writing one class and one registry line – no changes to checkout logic.
 */
import { sleep } from '../../utils/async';

export type PaymentMethodId = 'card' | 'paypal' | 'cod';

export interface PaymentDetails {
  cardNumber?: string;
}

export interface PaymentProcessor {
  readonly id: PaymentMethodId;
  readonly label: string;
  pay(amount: number, details: PaymentDetails): Promise<void>;
}

class CardProcessor implements PaymentProcessor {
  readonly id = 'card' as const;
  readonly label = 'Credit / debit card';

  async pay(_amount: number, details: PaymentDetails): Promise<void> {
    await sleep(900);
    const digits = (details.cardNumber ?? '').replace(/\s+/g, '');
    if (!/^\d{16}$/.test(digits)) throw new Error('Card number must be 16 digits.');
    // Demo rule so learners can exercise the failure path.
    if (digits.endsWith('0002')) throw new Error('Your card was declined. Please try another payment method.');
  }
}

class PayPalProcessor implements PaymentProcessor {
  readonly id = 'paypal' as const;
  readonly label = 'PayPal';

  async pay(): Promise<void> {
    await sleep(700);
  }
}

class CashOnDeliveryProcessor implements PaymentProcessor {
  readonly id = 'cod' as const;
  readonly label = 'Cash on delivery';

  async pay(): Promise<void> {
    await sleep(200);
  }
}

const registry: Record<PaymentMethodId, () => PaymentProcessor> = {
  card: () => new CardProcessor(),
  paypal: () => new PayPalProcessor(),
  cod: () => new CashOnDeliveryProcessor(),
};

export const createPaymentProcessor = (id: PaymentMethodId): PaymentProcessor => registry[id]();

export const paymentMethodOptions: { id: PaymentMethodId; label: string; hint: string }[] = [
  { id: 'card', label: 'Credit / debit card', hint: 'Visa, Mastercard, Amex' },
  { id: 'paypal', label: 'PayPal', hint: 'Pay with your PayPal balance' },
  { id: 'cod', label: 'Cash on delivery', hint: 'Pay when your groceries arrive' },
];
