import type { ReactNode } from 'react';
import type { PriceBreakdown } from '../../types';
import { formatCurrency } from '../../utils/money';

interface Props {
  breakdown: PriceBreakdown;
  couponLabel?: string | null;
  children?: ReactNode;
}

export function OrderSummary({ breakdown, couponLabel, children }: Props) {
  return (
    <aside className="card summary" aria-label="Order summary">
      <h2>Order summary</h2>
      <dl className="summary-rows">
        <div>
          <dt>Subtotal</dt>
          <dd>{formatCurrency(breakdown.subtotal)}</dd>
        </div>
        {breakdown.discount > 0 && (
          <div className="discount">
            <dt>Discount{couponLabel ? ` (${couponLabel.split(' · ')[0]})` : ''}</dt>
            <dd>−{formatCurrency(breakdown.discount)}</dd>
          </div>
        )}
        <div>
          <dt>Shipping</dt>
          <dd>{breakdown.shipping === 0 ? 'Free' : formatCurrency(breakdown.shipping)}</dd>
        </div>
        <div>
          <dt>Estimated tax</dt>
          <dd>{formatCurrency(breakdown.tax)}</dd>
        </div>
        <div className="total">
          <dt>Total</dt>
          <dd>{formatCurrency(breakdown.total)}</dd>
        </div>
      </dl>
      {children}
    </aside>
  );
}
