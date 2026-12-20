import { Icon } from './Icon';

interface Props {
  value: number;
  min?: number;
  max: number;
  onChange: (next: number) => void;
  label?: string;
}

/** Fully controlled component: it owns no state, the parent decides what the value is. */
export function QuantityStepper({ value, min = 0, max, onChange, label = 'Quantity' }: Props) {
  return (
    <div className="stepper" role="group" aria-label={label}>
      <button type="button" aria-label="Decrease quantity" disabled={value <= min} onClick={() => onChange(value - 1)}>
        <Icon name="minus" size={16} />
      </button>
      <output aria-live="polite">{value}</output>
      <button type="button" aria-label="Increase quantity" disabled={value >= max} onClick={() => onChange(value + 1)}>
        <Icon name="plus" size={16} />
      </button>
    </div>
  );
}
