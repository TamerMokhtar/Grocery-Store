import { describe, expect, it } from 'vitest';
import type { Services } from '../app/services';
import { setupStore } from '../app/store';
import { products } from '../data/products';
import { CheckoutFacade } from '../patterns/facade/CheckoutFacade';
import { EventBus } from '../patterns/observer/EventBus';
import { cartHistory } from './cart/cartHistory';
import { AddToCartCommand, ClearCartCommand, SetQuantityCommand, type CartPorts } from './cart/commands';
import { selectCartCount, selectPriceBreakdown } from './cart/selectors';
import { setCoupon } from './cart/cartSlice';
import { resetFilters, setCategory, setMaxPrice, setSearch, setSort, toggleOrganic } from './filters/filtersSlice';
import { fetchProducts } from './products/productsSlice';
import { selectVisibleProducts } from './products/selectors';
import { toggleWishlist } from './wishlist/wishlistSlice';

// Dependency injection pays off: tests get a fake repository with zero latency.
const fakeServices: Services = {
  productRepository: { getAll: async () => structuredClone(products), getById: async () => undefined },
  checkoutFacade: new CheckoutFacade(new EventBus<any>()),
};

async function loadedStore() {
  const store = setupStore({}, fakeServices);
  await store.dispatch(fetchProducts());
  const ports: CartPorts = { dispatch: store.dispatch, getItems: () => store.getState().cart.items };
  return { store, ports };
}

describe('products + filters', () => {
  it('loads products into the normalized store', async () => {
    const { store } = await loadedStore();
    expect(store.getState().products.status).toBe('succeeded');
    expect(store.getState().products.ids).toHaveLength(products.length);
  });

  it('combines search, category, organic, price and sort', async () => {
    const { store } = await loadedStore();
    store.dispatch(setCategory('Fruits'));
    store.dispatch(toggleOrganic());
    store.dispatch(setSort('price-desc'));
    const result = selectVisibleProducts(store.getState());
    expect(result.length).toBeGreaterThan(0);
    expect(result.every((p) => p.category === 'Fruits' && p.organic)).toBe(true);

    store.dispatch(resetFilters());
    store.dispatch(setSearch('salmon'));
    expect(selectVisibleProducts(store.getState()).map((p) => p.name)).toEqual(['Atlantic Salmon']);

    store.dispatch(setSearch(''));
    store.dispatch(setMaxPrice(1));
    expect(selectVisibleProducts(store.getState()).every((p) => p.price <= 1.3)).toBe(true);
  });

  it('memoizes the visible list while inputs are unchanged', async () => {
    const { store } = await loadedStore();
    const a = selectVisibleProducts(store.getState());
    store.dispatch(toggleWishlist('p001')); // unrelated slice
    expect(selectVisibleProducts(store.getState())).toBe(a);
  });
});

describe('cart + commands', () => {
  it('caps quantity at stock and supports undo/redo of add, set, clear', async () => {
    cartHistory.clear();
    const { store, ports } = await loadedStore();
    const strawberries = products[2]; // stock 12

    cartHistory.run(new AddToCartCommand(ports, strawberries, 50));
    expect(store.getState().cart.items[strawberries.id]).toBe(12);

    cartHistory.run(new SetQuantityCommand(ports, strawberries, 3));
    expect(selectCartCount(store.getState())).toBe(3);

    cartHistory.run(new ClearCartCommand(ports));
    expect(selectCartCount(store.getState())).toBe(0);

    cartHistory.undo(); // un-clear
    expect(selectCartCount(store.getState())).toBe(3);
    cartHistory.undo(); // back to 12
    expect(selectCartCount(store.getState())).toBe(12);
    cartHistory.redo();
    expect(selectCartCount(store.getState())).toBe(3);
    cartHistory.clear();
  });

  it('derives the price breakdown from the coupon + lines', async () => {
    const { store, ports } = await loadedStore();
    cartHistory.run(new AddToCartCommand(ports, products[20], 5)); // salmon ×5
    const without = selectPriceBreakdown(store.getState());
    store.dispatch(setCoupon('FRESH10'));
    const withCoupon = selectPriceBreakdown(store.getState());
    expect(withCoupon.discount).toBeGreaterThan(0);
    expect(withCoupon.total).toBeLessThan(without.total);
    cartHistory.clear();
  });
});

describe('checkout flow', () => {
  it('empties the cart and stores the order when placeOrder succeeds', async () => {
    const { store, ports } = await loadedStore();
    cartHistory.run(new AddToCartCommand(ports, products[0], 2));
    const { placeOrder } = await import('./orders/ordersSlice');
    const { selectCartLines } = await import('./cart/selectors');

    const result = await store.dispatch(
      placeOrder({
        customer: { fullName: 'A', email: 'a@b.co', address: 'x', city: 'y', zip: '1' },
        payment: { method: 'cod' },
        lines: selectCartLines(store.getState()),
        couponCode: null,
      }),
    );
    expect(result.type).toBe(placeOrder.fulfilled.type);
    expect(store.getState().cart.items).toEqual({});
    expect(store.getState().orders.list).toHaveLength(1);
    cartHistory.clear();
  });
});
