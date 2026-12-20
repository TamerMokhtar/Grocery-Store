import { configureStore } from '@reduxjs/toolkit';
import { StorageService } from '../services/StorageService';
import { initialCartState, type CartState } from '../features/cart/cartSlice';
import { initialWishlistState, type WishlistState } from '../features/wishlist/wishlistSlice';
import type { Order } from '../types';
import { eventsMiddleware, persistenceMiddleware } from './middleware';
import { rootReducer, type RootState } from './rootReducer';
import { services, type Services } from './services';

/** Rehydrate the slices persisted by `persistenceMiddleware`. */
export function loadPersistedState(): Partial<RootState> {
  const storage = StorageService.getInstance();
  return {
    cart: storage.get<CartState>('cart', initialCartState),
    wishlist: storage.get<WishlistState>('wishlist', initialWishlistState),
    orders: { list: storage.get<Order[]>('orders', []), checkoutStatus: 'idle', checkoutError: null },
  };
}

/**
 * FACTORY FUNCTION: tests (or SSR) can build isolated stores with fake services
 * and no persisted state: `setupStore({}, fakeServices)`.
 */
export function setupStore(preloadedState: Partial<RootState> = {}, extra: Services = services) {
  return configureStore({
    reducer: rootReducer,
    preloadedState,
    middleware: (getDefault) =>
      getDefault({ thunk: { extraArgument: extra } }).concat(persistenceMiddleware, eventsMiddleware),
  });
}

export const store = setupStore(loadPersistedState());

export type AppStore = typeof store;
export type AppDispatch = typeof store.dispatch;
export type { RootState };
