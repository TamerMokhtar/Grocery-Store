import type { ReactNode } from 'react';
import { ButtonLink } from './Button';

export function Spinner({ label = 'Loading…' }: { label?: string }) {
  return (
    <div className="spinner-wrap" role="status">
      <span className="spinner" />
      <span className="muted">{label}</span>
    </div>
  );
}

interface EmptyStateProps {
  emoji: string;
  title: string;
  message: string;
  action?: { to: string; label: string };
  children?: ReactNode;
}

export function EmptyState({ emoji, title, message, action, children }: EmptyStateProps) {
  return (
    <div className="empty-state">
      <div className="empty-emoji" aria-hidden="true">
        {emoji}
      </div>
      <h2>{title}</h2>
      <p className="muted">{message}</p>
      {action && <ButtonLink to={action.to}>{action.label}</ButtonLink>}
      {children}
    </div>
  );
}

export function ProductSkeletons({ count = 8 }: { count?: number }) {
  return (
    <div className="product-grid" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="card skeleton-card">
          <div className="skeleton skeleton-img" />
          <div className="skeleton skeleton-line" />
          <div className="skeleton skeleton-line short" />
        </div>
      ))}
    </div>
  );
}
