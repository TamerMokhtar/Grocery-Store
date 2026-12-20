/**
 * STATE MANAGEMENT: the cart stores the *minimum* (productId -> quantity).
 * Everything else – product names, prices, totals – is DERIVED in selectors, so
 * there is a single source of truth and no data to keep in sync.
 */
import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { placeOrder } from '../orders/ordersSlice';

export interface CartState {
  items: Record<string, number>;
  couponCode: string | null;
}

export const initialCartState: CartState = { items: {}, couponCode: null };

const cartSlice = createSlice({
  name: 'cart',
  initialState: initialCartState,
  reducers: {
    /** Increase quantity, capped at the product's stock. */
    addItem: (state, action: PayloadAction<{ productId: string; quantity: number; max: number }>) => {
      const { productId, quantity, max } = action.payload;
      const next = Math.min((state.items[productId] ?? 0) + quantity, max);
      if (next > 0) state.items[productId] = next;
    },
    /** Set an exact quantity; 0 (or less) removes the line. */
    setQuantity: (state, action: PayloadAction<{ productId: string; quantity: number }>) => {
      const { productId, quantity } = action.payload;
      if (quantity <= 0) delete state.items[productId];
      else state.items[productId] = quantity;
    },
    /** Replace the whole cart (used by "undo clear cart"). */
    restoreCart: (state, action: PayloadAction<Record<string, number>>) => {
      state.items = action.payload;
    },
    clearCart: (state) => {
      state.items = {};
    },
    setCoupon: (state, action: PayloadAction<string | null>) => {
      state.couponCode = action.payload;
    },
  },
  extraReducers: (builder) => {
    // Slices can react to each other's actions without importing each other's state.
    builder.addCase(placeOrder.fulfilled, () => initialCartState);
  },
});

export const { addItem, setQuantity, restoreCart, clearCart, setCoupon } = cartSlice.actions;
export default cartSlice.reducer;
