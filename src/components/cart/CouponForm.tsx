import { useState, type FormEvent } from 'react';
import { useAppSelector } from '../../app/hooks';
import { selectActiveCoupon } from '../../features/cart/selectors';
import { useCart } from '../../hooks/useCart';
import { availableCouponCodes, isValidCoupon, normalizeCode } from '../../patterns/factory/couponFactory';
import { Button } from '../ui/Button';

export function CouponForm() {
  const { applyCoupon, couponCode } = useCart();
  const active = useAppSelector(selectActiveCoupon);
  const [input, setInput] = useState('');
  const [error, setError] = useState<string | null>(null);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!isValidCoupon(input)) {
      setError(`“${input.trim()}” isn't a valid code.`);
      return;
    }
    applyCoupon(normalizeCode(input));
    setInput('');
    setError(null);
  };

  if (active && couponCode) {
    return (
      <div className="coupon-applied">
        <span>
          🎟️ <strong>{active.label}</strong>
        </span>
        <Button variant="ghost" size="sm" onClick={() => applyCoupon(null)}>
          Remove
        </Button>
      </div>
    );
  }

  return (
    <form className="coupon" onSubmit={submit} noValidate>
      <label htmlFor="coupon">Promo code</label>
      <div className="coupon-row">
        <input
          id="coupon"
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            setError(null);
          }}
          placeholder="e.g. FRESH10"
          aria-invalid={!!error}
          aria-describedby={error ? 'coupon-error' : undefined}
        />
        <Button type="submit" variant="outline" disabled={!input.trim()}>
          Apply
        </Button>
      </div>
      {error ? (
        <p id="coupon-error" className="field-error">
          {error}
        </p>
      ) : (
        <p className="muted small">Try {availableCouponCodes.join(', ')}</p>
      )}
    </form>
  );
}
