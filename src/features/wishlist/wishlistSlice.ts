import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export interface WishlistState {
  ids: string[];
}

export const initialWishlistState: WishlistState = { ids: [] };

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState: initialWishlistState,
  reducers: {
    toggleWishlist: (state, action: PayloadAction<string>) => {
      const i = state.ids.indexOf(action.payload);
      if (i === -1) state.ids.push(action.payload);
      else state.ids.splice(i, 1);
    },
  },
});

export const { toggleWishlist } = wishlistSlice.actions;
export default wishlistSlice.reducer;
