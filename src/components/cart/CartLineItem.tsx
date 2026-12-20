import { Link } from 'react-router-dom';
import type { PricedLine } from '../../types';
import { formatCurrency } from '../../utils/money';
import { ProductVisual } from '../product/ProductVisual';
import { Icon } from '../ui/Icon';
import { QuantityStepper } from '../ui/QuantityStepper';

interface Props {
  line: PricedLine;
  onQuantityChange: (line: PricedLine, quantity: number) => void;
  onRemove: (line: PricedLine) => void;
}

export function CartLineItem({ line, onQuantityChange, onRemove }: Props) {
  const { product, quantity, unitPrice, lineTotal } = line;
  return (
    <li className="cart-line">
      <Link to={`/product/${product.id}`}>
        <ProductVisual product={product} />
      </Link>
      <div className="cart-line-info">
        <Link to={`/product/${product.id}`} className="cart-line-name">
          {product.name}
        </Link>
        <span className="muted">
          {formatCurrency(unitPrice)} / {product.unit}
          {product.discountPercent > 0 && <span className="badge badge-sale inline">-{product.discountPercent}%</span>}
        </span>
      </div>
      <QuantityStepper
        value={quantity}
        min={1}
        max={product.stock}
        onChange={(q) => onQuantityChange(line, q)}
        label={`${product.name} quantity`}
      />
      <strong className="cart-line-total">{formatCurrency(lineTotal)}</strong>
      <button type="button" className="icon-btn danger" aria-label={`Remove ${product.name}`} onClick={() => onRemove(line)}>
        <Icon name="trash" size={18} />
      </button>
    </li>
  );
}
