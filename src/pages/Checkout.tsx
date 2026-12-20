import { useReducer, type ChangeEvent, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import { OrderSummary } from '../components/cart/OrderSummary';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/Feedback';
import { cartHistory } from '../features/cart/cartHistory';
import { selectActiveCoupon } from '../features/cart/selectors';
import { placeOrder, resetCheckout } from '../features/orders/ordersSlice';
import { useCart } from '../hooks/useCart';
import { paymentMethodOptions, type PaymentMethodId } from '../patterns/factory/paymentFactory';
import { formatCurrency } from '../utils/money';

/**
 * STATE MANAGEMENT: form state is *local* (useReducer) – nobody else needs it, so it
 * doesn't belong in Redux. Only the final, validated request is dispatched.
 */
interface FormValues {
  fullName: string;
  email: string;
  address: string;
  city: string;
  zip: string;
  payment: PaymentMethodId;
  cardNumber: string;
}
type Errors = Partial<Record<keyof FormValues, string>>;
interface FormState {
  values: FormValues;
  errors: Errors;
  submitted: boolean;
}
type FormAction =
  | { type: 'change'; field: keyof FormValues; value: string }
  | { type: 'submit-attempt'; errors: Errors };

const initialState: FormState = {
  values: { fullName: '', email: '', address: '', city: '', zip: '', payment: 'card', cardNumber: '' },
  errors: {},
  submitted: false,
};

export function validate(v: FormValues): Errors {
  const errors: Errors = {};
  if (v.fullName.trim().length < 2) errors.fullName = 'Please enter your full name.';
  if (!/^\S+@\S+\.\S+$/.test(v.email)) errors.email = 'Enter a valid email address.';
  if (v.address.trim().length < 5) errors.address = 'Enter your street address.';
  if (v.city.trim().length < 2) errors.city = 'Enter your city.';
  if (!/^\d{4,6}$/.test(v.zip.trim())) errors.zip = 'Enter a 4–6 digit ZIP code.';
  if (v.payment === 'card' && !/^\d{16}$/.test(v.cardNumber.replace(/\s+/g, '')))
    errors.cardNumber = 'Card number must be 16 digits.';
  return errors;
}

function reducer(state: FormState, action: FormAction): FormState {
  switch (action.type) {
    case 'change': {
      const values = { ...state.values, [action.field]: action.value };
      // After the first submit attempt, re-validate live so errors disappear as the user fixes them.
      return { values, submitted: state.submitted, errors: state.submitted ? validate(values) : state.errors };
    }
    case 'submit-attempt':
      return { ...state, submitted: true, errors: action.errors };
  }
}

export default function Checkout() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { lines, breakdown, couponCode } = useCart();
  const coupon = useAppSelector(selectActiveCoupon);
  const { checkoutStatus, checkoutError } = useAppSelector((s) => s.orders);
  const [form, formDispatch] = useReducer(reducer, initialState);
  const busy = checkoutStatus === 'loading';

  if (lines.length === 0 && !busy) {
    return (
      <div className="container page">
        <EmptyState emoji="🧺" title="Nothing to check out" message="Your cart is empty." action={{ to: '/shop', label: 'Go shopping' }} />
      </div>
    );
  }

  const onChange = (field: keyof FormValues) => (e: ChangeEvent<HTMLInputElement>) =>
    formDispatch({ type: 'change', field, value: e.target.value });

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const errors = validate(form.values);
    formDispatch({ type: 'submit-attempt', errors });
    if (Object.keys(errors).length > 0) return;

    const { fullName, email, address, city, zip, payment, cardNumber } = form.values;
    try {
      const order = await dispatch(
        placeOrder({
          customer: { fullName, email, address, city, zip },
          payment: { method: payment, cardNumber },
          lines,
          couponCode,
        }),
      ).unwrap();
      cartHistory.clear(); // the old undo stack no longer makes sense
      dispatch(resetCheckout());
      navigate(`/order/${order.id}`, { replace: true });
    } catch {
      /* the error message is already in the store (checkoutError) */
    }
  };

  const field = (name: keyof FormValues, label: string, props: { type?: string; autoComplete?: string; placeholder?: string } = {}) => (
    <div className={form.errors[name] ? 'field has-error' : 'field'}>
      <label htmlFor={name}>{label}</label>
      <input
        id={name}
        name={name}
        value={form.values[name]}
        onChange={onChange(name)}
        aria-invalid={!!form.errors[name]}
        aria-describedby={form.errors[name] ? `${name}-error` : undefined}
        disabled={busy}
        {...props}
      />
      {form.errors[name] && (
        <p id={`${name}-error`} className="field-error">
          {form.errors[name]}
        </p>
      )}
    </div>
  );

  return (
    <div className="container page">
      <header className="page-head">
        <h1>Checkout</h1>
      </header>

      <form className="checkout-layout" onSubmit={onSubmit} noValidate>
        <div className="checkout-main">
          <fieldset className="card" disabled={busy}>
            <legend>Delivery details</legend>
            <div className="form-grid">
              {field('fullName', 'Full name', { autoComplete: 'name' })}
              {field('email', 'Email', { type: 'email', autoComplete: 'email' })}
              <div className="span-2">{field('address', 'Street address', { autoComplete: 'street-address' })}</div>
              {field('city', 'City', { autoComplete: 'address-level2' })}
              {field('zip', 'ZIP code', { autoComplete: 'postal-code' })}
            </div>
          </fieldset>

          <fieldset className="card" disabled={busy}>
            <legend>Payment</legend>
            <div className="radio-list">
              {paymentMethodOptions.map((m) => (
                <label key={m.id} className={form.values.payment === m.id ? 'radio-card active' : 'radio-card'}>
                  <input
                    type="radio"
                    name="payment"
                    value={m.id}
                    checked={form.values.payment === m.id}
                    onChange={onChange('payment')}
                  />
                  <span>
                    <strong>{m.label}</strong>
                    <span className="muted small">{m.hint}</span>
                  </span>
                </label>
              ))}
            </div>
            {form.values.payment === 'card' && (
              <>
                {field('cardNumber', 'Card number', { autoComplete: 'cc-number', placeholder: '4242 4242 4242 4242' })}
                <p className="muted small">
                  Demo: any 16 digits work. Use <code>4000 0000 0000 0002</code> to simulate a declined card.
                </p>
              </>
            )}
          </fieldset>
        </div>

        <OrderSummary breakdown={breakdown} couponLabel={coupon?.label}>
          <ul className="mini-lines">
            {lines.map((l) => (
              <li key={l.product.id}>
                <span>
                  {l.product.emoji} {l.product.name} × {l.quantity}
                </span>
                <span>{formatCurrency(l.lineTotal)}</span>
              </li>
            ))}
          </ul>
          {checkoutError && (
            <p className="alert" role="alert">
              {checkoutError}
            </p>
          )}
          <Button type="submit" size="lg" block disabled={busy}>
            {busy ? 'Processing payment…' : `Place order · ${formatCurrency(breakdown.total)}`}
          </Button>
        </OrderSummary>
      </form>
    </div>
  );
}
