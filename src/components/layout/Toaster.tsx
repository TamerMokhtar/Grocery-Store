import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { dismissToast, type Toast } from '../../features/toasts/toastsSlice';
import { Icon } from '../ui/Icon';

function ToastItem({ toast }: { toast: Toast }) {
  const dispatch = useAppDispatch();
  useEffect(() => {
    const id = setTimeout(() => dispatch(dismissToast(toast.id)), 3200);
    return () => clearTimeout(id);
  }, [dispatch, toast.id]);

  return (
    <div className={`toast toast-${toast.kind}`} role="status">
      <Icon name={toast.kind === 'error' ? 'x' : 'check'} size={18} />
      <span>{toast.message}</span>
      <button type="button" aria-label="Dismiss" onClick={() => dispatch(dismissToast(toast.id))}>
        <Icon name="x" size={14} />
      </button>
    </div>
  );
}

export function Toaster() {
  const toasts = useAppSelector((s) => s.toasts);
  return (
    <div className="toaster" aria-live="polite">
      {toasts.map((t) => (
        <ToastItem key={t.id} toast={t} />
      ))}
    </div>
  );
}
