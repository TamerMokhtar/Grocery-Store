import { createSlice, nanoid, type PayloadAction } from '@reduxjs/toolkit';

export type ToastKind = 'success' | 'info' | 'error';

export interface Toast {
  id: string;
  message: string;
  kind: ToastKind;
}

const toastsSlice = createSlice({
  name: 'toasts',
  initialState: [] as Toast[],
  reducers: {
    // `prepare` keeps reducers pure: the random id is generated before the reducer runs.
    showToast: {
      reducer: (state, action: PayloadAction<Toast>) => {
        state.push(action.payload);
        if (state.length > 4) state.shift();
      },
      prepare: (message: string, kind: ToastKind = 'success') => ({
        payload: { id: nanoid(), message, kind },
      }),
    },
    dismissToast: (state, action: PayloadAction<string>) => state.filter((t) => t.id !== action.payload),
  },
});

export const { showToast, dismissToast } = toastsSlice.actions;
export default toastsSlice.reducer;
