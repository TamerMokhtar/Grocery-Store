/**
 * CUSTOM HOOK as a façade for components: they get a tiny, intention-revealing API
 * (`add`, `setQuantity`, `undo`…) and never see Redux, commands or history stacks.
 */
import { useCallback, useMemo, useSyncExternalStore } from 'react';
import { useAppDispatch, useAppSelector, useAppStore } from '../app/hooks';
import { cartHistory } from '../features/cart/cartHistory';
import { AddToCartCommand, ClearCartCommand, SetQuantityCommand, type CartPorts } from '../features/cart/commands';
import { selectCartCount, selectCartItems, selectCartLines, selectPriceBreakdown } from '../features/cart/selectors';
import { setCoupon } from '../features/cart/cartSlice';
import type { Product } from '../types';

export function useCart() {
  const dispatch = useAppDispatch();
  const store = useAppStore();

  const items = useAppSelector(selectCartItems);
  const lines = useAppSelector(selectCartLines);
  const count = useAppSelector(selectCartCount);
  const breakdown = useAppSelector(selectPriceBreakdown);
  const couponCode = useAppSelector((s) => s.cart.couponCode);

  // Subscribe React to the (non-Redux) command history.
  const history = useSyncExternalStore(cartHistory.subscribe, cartHistory.getSnapshot);

  const ports = useMemo<CartPorts>(
    () => ({ dispatch, getItems: () => store.getState().cart.items }),
    [dispatch, store],
  );

  const add = useCallback(
    (product: Product, quantity = 1) => cartHistory.run(new AddToCartCommand(ports, product, quantity)),
    [ports],
  );
  const changeQuantity = useCallback(
    (product: Product, quantity: number) => cartHistory.run(new SetQuantityCommand(ports, product, quantity)),
    [ports],
  );
  const remove = useCallback(
    (product: Product) => cartHistory.run(new SetQuantityCommand(ports, product, 0)),
    [ports],
  );
  const clear = useCallback(() => cartHistory.run(new ClearCartCommand(ports)), [ports]);
  const applyCoupon = useCallback((code: string | null) => dispatch(setCoupon(code)), [dispatch]);

  return {
    items,
    lines,
    count,
    breakdown,
    couponCode,
    quantityOf: (productId: string) => items[productId] ?? 0,
    add,
    changeQuantity,
    remove,
    clear,
    applyCoupon,
    history,
    undo: cartHistory.undo.bind(cartHistory),
    redo: cartHistory.redo.bind(cartHistory),
  };
}
