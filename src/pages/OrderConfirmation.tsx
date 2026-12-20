import { useParams } from 'react-router-dom';
import { useAppSelector } from '../app/hooks';
import { ButtonLink } from '../components/ui/Button';
import { EmptyState } from '../components/ui/Feedback';
import { Icon } from '../components/ui/Icon';
import { formatCurrency } from '../utils/money';

export default function OrderConfirmation() {
  const { id } = useParams();
  const order = useAppSelector((s) => s.orders.list.find((o) => o.id === id));

  if (!order)
    return (
      <div className="container page">
        <EmptyState emoji="📦" title="Order not found" message="We couldn't find that order on this device." action={{ to: '/shop', label: 'Back to shop' }} />
      </div>
    );

  const { breakdown } = order;
  return (
    <div className="container page narrow">
      <div className="card confirmation">
        <span className="success-mark">
          <Icon name="check" size={32} />
        </span>
        <h1>Thank you, {order.customer.fullName.split(' ')[0]}!</h1>
        <p className="muted">
          Order <strong>{order.id}</strong> is confirmed. We'll deliver to {order.customer.address}, {order.customer.city} within
          2 hours of your chosen window.
        </p>

        <ul className="mini-lines">
          {order.lines.map((l) => (
            <li key={l.productId}>
              <span>
                {l.emoji} {l.name} × {l.quantity}
              </span>
              <span>{formatCurrency(l.lineTotal)}</span>
            </li>
          ))}
        </ul>

        <dl className="summary-rows">
          <div>
            <dt>Subtotal</dt>
            <dd>{formatCurrency(breakdown.subtotal)}</dd>
          </div>
          {breakdown.discount > 0 && (
            <div className="discount">
              <dt>Discount{order.couponCode ? ` (${order.couponCode})` : ''}</dt>
              <dd>−{formatCurrency(breakdown.discount)}</dd>
            </div>
          )}
          <div>
            <dt>Shipping</dt>
            <dd>{breakdown.shipping === 0 ? 'Free' : formatCurrency(breakdown.shipping)}</dd>
          </div>
          <div>
            <dt>Tax</dt>
            <dd>{formatCurrency(breakdown.tax)}</dd>
          </div>
          <div className="total">
            <dt>Total paid · {order.paymentLabel}</dt>
            <dd>{formatCurrency(breakdown.total)}</dd>
          </div>
        </dl>

        <ButtonLink to="/shop" size="lg">
          Keep shopping
        </ButtonLink>
      </div>
    </div>
  );
}
