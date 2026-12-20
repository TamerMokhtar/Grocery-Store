/**
 * STATE MANAGEMENT: normalized server-ish data with createEntityAdapter + createAsyncThunk.
 * `ids` + `entities` give O(1) lookup by id and ready-made memoizable selectors.
 */
import { createAsyncThunk, createEntityAdapter, createSlice } from '@reduxjs/toolkit';
import type { Services } from '../../app/services';
import type { Product, RequestStatus } from '../../types';

export const productsAdapter = createEntityAdapter<Product>();

export const fetchProducts = createAsyncThunk<Product[], void, { extra: Services }>(
  'products/fetchAll',
  (_arg, { extra }) => extra.productRepository.getAll(),
);

const productsSlice = createSlice({
  name: 'products',
  initialState: productsAdapter.getInitialState({
    status: 'idle' as RequestStatus,
    error: null as string | null,
  }),
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.status = 'succeeded';
        productsAdapter.setAll(state, action.payload);
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message ?? 'Could not load products';
      });
  },
});

export default productsSlice.reducer;
