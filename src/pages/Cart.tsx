import { useAppSelector } from '../app/hooks';
import { CartLineItem } from '../components/cart/CartLineItem';
import { CouponForm } from '../components/cart/CouponForm';
import { OrderSummary } from '../components/cart/OrderSummary';
import { Button, ButtonLink } from '../components/ui/Button';
import { EmptyState } from '../components/ui/Feedback';
import { Icon } from '../components/ui/Icon';
import { selectActiveCoupon } from '../features/cart/selectors';
import { FREE_SHIPPING_THRESHOLD } from '../patterns/decorator/priceCalculator';
import { useCart } from '../hooks/useCart';
import { formatCurrency } from '../utils/money';

export default function Cart() {
  const { lines, count, breakdown, changeQuantity, remove, clear, undo, redo, history } = useCart();
  const coupon = useAppSelector(selectActiveCoupon);

  const toGoForFree = Math.max(FREE_SHIPPING_THRESHOLD - (breakdown.subtotal - breakdown.discount), 0);
  const progress = Math.min(((breakdown.subtotal - breakdown.discount) / FREE_SHIPPING_THRESHOLD) * 100, 100);

  const undoRedo = (
    <div className="undo-bar" role="group" aria-label="Cart history">
      <Button variant="ghost" size="sm" disabled={!history.canUndo} onClick={undo} title={history.undoLabel ? `Undo: ${history.undoLabel}` : undefined}>
        <Icon name="undo" size={16} /> Undo{history.undoLabel ? ` ${history.undoLabel}` : ''}
      </Button>
      <Button variant="ghost" size="sm" disabled={!history.canRedo} onClick={redo} title={history.redoLabel ? `Redo: ${history.redoLabel}` : undefined}>
        <Icon name="redo" size={16} /> Redo
      </Button>
    </div>
  );

  if (lines.length === 0) {
    return (
      <div className="container page">
        <EmptyState emoji="🛒" title="Your cart is empty" message="Add some fresh groceries to get started." action={{ to: '/shop', label: 'Browse products' }}>
          {history.canUndo && undoRedo}
        </EmptyState>
      </div>
    );
  }

  return (
    <div className="container page">
      <header className="page-head">
        <div>
          <h1>Your cart</h1>
          <p className="muted">{count} {count === 1 ? 'item' : 'items'}</p>
        </div>
        <div className="page-head-actions">
          {undoRedo}
          <Button variant="outline" size="sm" onClick={clear}>
            <Icon name="trash" size={16} /> Clear cart
          </Button>
        </div>
      </header>

      <div className="cart-layout">
        <div className="card">
          <div className="shipping-progress" aria-live="polite">
            <p>
              {toGoForFree > 0 ? (
                <>
                  Add <strong>{formatCurrency(toGoForFree)}</strong> more for <strong>free delivery</strong>
                </>
              ) : (
                <>🎉 You've unlocked <strong>free delivery</strong>!</>
              )}
            </p>
            <div className="progress" role="progressbar" aria-valuenow={Math.round(progress)} aria-valuemin={0} aria-valuemax={100}>
              <span style={{ width: `${progress}%` }} />
            </div>
          </div>
          <ul className="cart-lines">
            {lines.map((line) => (
              <CartLineItem
                key={line.product.id}
                line={line}
                onQuantityChange={(l, q) => changeQuantity(l.product, q)}
                onRemove={(l) => remove(l.product)}
              />
            ))}
          </ul>
        </div>

        <OrderSummary breakdown={breakdown} couponLabel={coupon?.label}>
          <CouponForm />
          <ButtonLink to="/checkout" size="lg" block>
            Checkout · {formatCurrency(breakdown.total)}
          </ButtonLink>
          <ButtonLink to="/shop" variant="ghost" block>
            Continue shopping
          </ButtonLink>
        </OrderSummary>
      </div>
    </div>
  );
}
