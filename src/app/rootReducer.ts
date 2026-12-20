import { combineReducers } from '@reduxjs/toolkit';
import cart from '../features/cart/cartSlice';
import filters from '../features/filters/filtersSlice';
import orders from '../features/orders/ordersSlice';
import products from '../features/products/productsSlice';
import toasts from '../features/toasts/toastsSlice';
import wishlist from '../features/wishlist/wishlistSlice';

export const rootReducer = combineReducers({ products, filters, cart, wishlist, orders, toasts });

export type RootState = ReturnType<typeof rootReducer>;
