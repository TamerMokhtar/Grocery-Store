/**
 * PRESENTATIONAL ("dumb") component: renders props, owns no data fetching and
 * knows nothing about Redux. `ProductCardContainer` is the matching container.
 * `memo` skips re-rendering when props are shallow-equal.
 */
import { memo } from 'react';
import { Link } from 'react-router-dom';
import type { Product } from '../../types';
import { Button } from '../ui/Button';
import { Icon } from '../ui/Icon';
import { PriceTag } from '../ui/PriceTag';
import { QuantityStepper } from '../ui/QuantityStepper';
import { Rating } from '../ui/Rating';
import { ProductVisual } from './ProductVisual';

interface Props {
  product: Product;
  quantityInCart: number;
  wished: boolean;
  onAdd: (product: Product) => void;
  onQuantityChange: (product: Product, quantity: number) => void;
  onToggleWish: (product: Product) => void;
}

export const ProductCard = memo(function ProductCard({
  product,
  quantityInCart,
  wished,
  onAdd,
  onQuantityChange,
  onToggleWish,
}: Props) {
  const soldOut = product.stock === 0;
  return (
    <article className="card product-card">
      <div className="badges">
        {product.discountPercent > 0 && <span className="badge badge-sale">-{product.discountPercent}%</span>}
        {product.organic && (
          <span className="badge badge-organic">
            <Icon name="leaf" size={12} /> Organic
          </span>
        )}
      </div>
      <button
        type="button"
        className={wished ? 'wish-btn active' : 'wish-btn'}
        aria-pressed={wished}
        aria-label={wished ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
        onClick={() => onToggleWish(product)}
      >
        <Icon name="heart" size={18} filled={wished} />
      </button>

      <Link to={`/product/${product.id}`} className="product-link" aria-label={`View ${product.name}`}>
        <ProductVisual product={product} />
      </Link>

      <div className="product-body">
        <span className="product-category">{product.category}</span>
        <h3 className="product-name">
          <Link to={`/product/${product.id}`}>{product.name}</Link>
        </h3>
        <Rating value={product.rating} reviews={product.reviews} />
        {product.stock > 0 && product.stock <= 10 && <span className="low-stock">Only {product.stock} left</span>}
        <div className="product-footer">
          <PriceTag product={product} />
          {quantityInCart > 0 ? (
            <QuantityStepper
              value={quantityInCart}
              max={product.stock}
              onChange={(q) => onQuantityChange(product, q)}
              label={`${product.name} quantity`}
            />
          ) : (
            <Button size="sm" disabled={soldOut} onClick={() => onAdd(product)} aria-label={`Add ${product.name} to cart`}>
              <Icon name="plus" size={16} /> {soldOut ? 'Sold out' : 'Add'}
            </Button>
          )}
        </div>
      </div>
    </article>
  );
});
