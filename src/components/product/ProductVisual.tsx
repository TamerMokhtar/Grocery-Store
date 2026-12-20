import { categoryMeta } from '../../data/categories';
import type { Product } from '../../types';

/** Emoji "photo" on a category-tinted tile – keeps the demo asset-free. */
export function ProductVisual({ product, large = false }: { product: Product; large?: boolean }) {
  return (
    <div
      className={large ? 'product-visual large' : 'product-visual'}
      style={{ ['--tint' as string]: categoryMeta[product.category].tint }}
      role="img"
      aria-label={product.name}
    >
      <span className="product-emoji">{product.emoji}</span>
    </div>
  );
}
