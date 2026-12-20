import { Icon } from './Icon';

export function Rating({ value, reviews }: { value: number; reviews?: number }) {
  return (
    <span className="rating" aria-label={`Rated ${value.toFixed(1)} out of 5`}>
      <Icon name="star" size={14} filled />
      <strong>{value.toFixed(1)}</strong>
      {reviews !== undefined && <span className="muted">({reviews})</span>}
    </span>
  );
}
