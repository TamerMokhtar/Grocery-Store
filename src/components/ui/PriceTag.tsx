import type { Product } from '../../types';
import { effectivePrice, formatCurrency } from '../../utils/money';

export function PriceTag({ product, size = 'md' }: { product: Product; size?: 'md' | 'lg' }) {
  const onSale = product.discountPercent > 0;
  return (
    <span className={`price price-${size}`}>
      <span className="price-now">{formatCurrency(effectivePrice(product))}</span>
      {onSale && <s className="price-was">{formatCurrency(product.price)}</s>}
      <span className="price-unit">/ {product.unit}</span>
    </span>
  );
}
