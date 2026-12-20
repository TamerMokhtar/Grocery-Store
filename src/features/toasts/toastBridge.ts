/**
 * OBSERVER consumer: subscribes to domain events and turns them into toasts.
 * Neither the cart nor the wishlist knows toasts exist.
 */
import type { AppDispatch } from '../../app/store';
import { eventBus } from '../../patterns/observer/EventBus';
import { formatCurrency } from '../../utils/money';
import { showToast } from './toastsSlice';

export function registerToastBridge(dispatch: AppDispatch): () => void {
  const unsubscribers = [
    eventBus.on('cart:added', ({ name }) => dispatch(showToast(`${name} added to your cart`, 'success'))),
    eventBus.on('wishlist:toggled', ({ name, active }) =>
      dispatch(showToast(active ? `${name} saved to wishlist` : `${name} removed from wishlist`, 'info')),
    ),
    eventBus.on('order:placed', ({ orderId, total }) =>
      dispatch(showToast(`Order ${orderId} confirmed · ${formatCurrency(total)}`, 'success')),
    ),
  ];
  return () => unsubscribers.forEach((off) => off());
}
