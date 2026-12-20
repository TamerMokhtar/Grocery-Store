import type { Product } from '../../types';
import { ProductCardContainer } from './ProductCardContainer';

export function ProductGrid({ products }: { products: Product[] }) {
  return (
    <div className="product-grid">
      {products.map((p) => (
        <ProductCardContainer key={p.id} product={p} />
      ))}
    </div>
  );
}
