/**
 * MIDDLEWARE = CHAIN OF RESPONSIBILITY
 * ------------------------------------
 * Every dispatched action flows through a chain of functions before it reaches the
 * reducers. Each link may inspect it, run side effects, then call `next(action)`.
 * Keeping side effects here keeps reducers pure.
 */
import type { Middleware } from '@reduxjs/toolkit';
import { addItem } from '../features/cart/cartSlice';
import { toggleWishlist } from '../features/wishlist/wishlistSlice';
import { eventBus } from '../patterns/observer/EventBus';
import { StorageService } from '../services/StorageService';
import type { RootState } from './rootReducer';

/** Persist the slices users would be upset to lose. Only writes when a slice actually changed. */
export const persistenceMiddleware: Middleware<object, RootState> = (api) => (next) => (action) => {
  const before = api.getState();
  const result = next(action);
  const after = api.getState();
  const storage = StorageService.getInstance();

  if (before.cart !== after.cart) storage.set('cart', after.cart);
  if (before.wishlist !== after.wishlist) storage.set('wishlist', after.wishlist);
  if (before.orders.list !== after.orders.list) storage.set('orders', after.orders.list);
  return result;
};

/** Translate low-level Redux actions into domain events other modules can observe. */
export const eventsMiddleware: Middleware<object, RootState> = (api) => (next) => (action) => {
  const result = next(action);
  const { products } = api.getState();

  if (addItem.match(action)) {
    const product = products.entities[action.payload.productId];
    if (product) eventBus.emit('cart:added', { productId: product.id, name: product.name });
  } else if (toggleWishlist.match(action)) {
    const product = products.entities[action.payload];
    const active = api.getState().wishlist.ids.includes(action.payload);
    if (product) eventBus.emit('wishlist:toggled', { productId: product.id, name: product.name, active });
  }
  return result;
};
