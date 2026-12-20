/** STATE MANAGEMENT: UI/query state kept in Redux so Header, Shop and Home can all read & write it. */
import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { SortKey } from '../../patterns/strategy/sortStrategies';
import type { Category } from '../../types';

export interface FiltersState {
  search: string;
  category: Category | 'All';
  sort: SortKey;
  maxPrice: number;
  organicOnly: boolean;
  onSaleOnly: boolean;
}

export const MAX_PRICE = 20;

export const initialFilters: FiltersState = {
  search: '',
  category: 'All',
  sort: 'featured',
  maxPrice: MAX_PRICE,
  organicOnly: false,
  onSaleOnly: false,
};

const filtersSlice = createSlice({
  name: 'filters',
  initialState: initialFilters,
  reducers: {
    setSearch: (state, action: PayloadAction<string>) => {
      state.search = action.payload;
    },
    setCategory: (state, action: PayloadAction<Category | 'All'>) => {
      state.category = action.payload;
    },
    setSort: (state, action: PayloadAction<SortKey>) => {
      state.sort = action.payload;
    },
    setMaxPrice: (state, action: PayloadAction<number>) => {
      state.maxPrice = action.payload;
    },
    toggleOrganic: (state) => {
      state.organicOnly = !state.organicOnly;
    },
    toggleOnSale: (state) => {
      state.onSaleOnly = !state.onSaleOnly;
    },
    resetFilters: () => initialFilters,
  },
});

export const { setSearch, setCategory, setSort, setMaxPrice, toggleOrganic, toggleOnSale, resetFilters } =
  filtersSlice.actions;
export default filtersSlice.reducer;
