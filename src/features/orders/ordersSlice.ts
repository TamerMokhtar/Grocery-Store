import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { Services } from '../../app/services';
import type { CheckoutRequest } from '../../patterns/facade/CheckoutFacade';
import type { Order, RequestStatus } from '../../types';

/** The thunk is a thin adapter: UI -> facade. All the orchestration lives in CheckoutFacade. */
export const placeOrder = createAsyncThunk<Order, CheckoutRequest, { extra: Services }>(
  'orders/place',
  (request, { extra }) => extra.checkoutFacade.placeOrder(request),
);

export interface OrdersState {
  list: Order[];
  checkoutStatus: RequestStatus;
  checkoutError: string | null;
}

export const initialOrdersState: OrdersState = { list: [], checkoutStatus: 'idle', checkoutError: null };

const ordersSlice = createSlice({
  name: 'orders',
  initialState: initialOrdersState,
  reducers: {
    resetCheckout: (state) => {
      state.checkoutStatus = 'idle';
      state.checkoutError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(placeOrder.pending, (state) => {
        state.checkoutStatus = 'loading';
        state.checkoutError = null;
      })
      .addCase(placeOrder.fulfilled, (state, action) => {
        state.checkoutStatus = 'succeeded';
        state.list.unshift(action.payload);
      })
      .addCase(placeOrder.rejected, (state, action) => {
        state.checkoutStatus = 'failed';
        state.checkoutError = action.error.message ?? 'Something went wrong';
      });
  },
});

export const { resetCheckout } = ordersSlice.actions;
export default ordersSlice.reducer;
