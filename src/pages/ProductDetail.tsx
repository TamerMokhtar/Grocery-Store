import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import { ProductGrid } from '../components/product/ProductGrid';
import { ProductVisual } from '../components/product/ProductVisual';
import { Button, ButtonLink } from '../components/ui/Button';
import { EmptyState, Spinner } from '../components/ui/Feedback';
import { Icon } from '../components/ui/Icon';
import { PriceTag } from '../components/ui/PriceTag';
import { QuantityStepper } from '../components/ui/QuantityStepper';
import { Rating } from '../components/ui/Rating';
import { Tabs } from '../components/ui/Tabs';
import { selectProductById, selectProductsStatus, selectRelatedProducts } from '../features/products/selectors';
import { toggleWishlist } from '../features/wishlist/wishlistSlice';
import { useCart } from '../hooks/useCart';
import { effectivePrice, formatCurrency } from '../utils/money';

export default function ProductDetail() {
  const { id = '' } = useParams();
  const dispatch = useAppDispatch();
  const { add, quantityOf } = useCart();
  const [quantity, setQuantity] = useState(1);

  const status = useAppSelector(selectProductsStatus);
  const product = useAppSelector((s) => selectProductById(s, id));
  const related = useAppSelector((s) => selectRelatedProducts(s, id));
  const wished = useAppSelector((s) => s.wishlist.ids.includes(id));

  if (status === 'idle' || status === 'loading') return <Spinner label="Loading product…" />;
  if (!product)
    return (
      <div className="container">
        <EmptyState emoji="🥕" title="Product not found" message="It may have sold out or been removed." action={{ to: '/shop', label: 'Back to shop' }} />
      </div>
    );

  const inCart = quantityOf(product.id);
  const remaining = Math.max(product.stock - inCart, 0);

  return (
    <div className="container page">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link to="/shop">Shop</Link> / <span>{product.category}</span> / <span aria-current="page">{product.name}</span>
      </nav>

      <div className="detail">
        <ProductVisual product={product} large />

        <div className="detail-info">
          <span className="product-category">{product.category}</span>
          <h1>{product.name}</h1>
          <div className="detail-meta">
            <Rating value={product.rating} reviews={product.reviews} />
            {product.organic && (
              <span className="badge badge-organic">
                <Icon name="leaf" size={12} /> Organic
              </span>
            )}
            {product.discountPercent > 0 && <span className="badge badge-sale">Save {product.discountPercent}%</span>}
          </div>
          <PriceTag product={product} size="lg" />
          <p className="detail-desc">{product.description}</p>

          <p className={remaining > 0 ? 'stock ok' : 'stock none'}>
            {remaining > 0 ? `${remaining} available${inCart ? ` (${inCart} in your cart)` : ''}` : 'No more stock available'}
          </p>

          <div className="detail-actions">
            <QuantityStepper
              value={Math.min(quantity, Math.max(remaining, 1))}
              min={1}
              max={Math.max(remaining, 1)}
              onChange={setQuantity}
            />
            <Button
              size="lg"
              disabled={remaining === 0}
              onClick={() => {
                add(product, quantity);
                setQuantity(1);
              }}
            >
              <Icon name="cart" size={18} /> Add · {formatCurrency(effectivePrice(product) * Math.min(quantity, Math.max(remaining, 1)))}
            </Button>
            <Button
              variant="outline"
              size="lg"
              aria-pressed={wished}
              onClick={() => dispatch(toggleWishlist(product.id))}
            >
              <Icon name="heart" size={18} filled={wished} /> {wished ? 'Saved' : 'Save'}
            </Button>
          </div>

          {inCart > 0 && (
            <ButtonLink to="/cart" variant="ghost">
              View cart <Icon name="arrow" size={16} />
            </ButtonLink>
          )}
        </div>
      </div>

      <Tabs defaultTab="about">
        <Tabs.List>
          <Tabs.Tab id="about">About</Tabs.Tab>
          <Tabs.Tab id="details">Details</Tabs.Tab>
          <Tabs.Tab id="delivery">Delivery</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel id="about">
          <p>{product.description}</p>
          <p className="muted">Store in a cool, dry place or refrigerate as directed. Rinse produce before eating.</p>
        </Tabs.Panel>
        <Tabs.Panel id="details">
          <dl className="spec-list">
            <dt>Category</dt>
            <dd>{product.category}</dd>
            <dt>Sold by</dt>
            <dd>{product.unit}</dd>
            <dt>Organic</dt>
            <dd>{product.organic ? 'Yes' : 'No'}</dd>
            <dt>SKU</dt>
            <dd>{product.id.toUpperCase()}</dd>
          </dl>
        </Tabs.Panel>
        <Tabs.Panel id="delivery">
          <p>Free delivery on orders over $50, otherwise a flat $4.99. Choose a 2-hour window at checkout.</p>
        </Tabs.Panel>
      </Tabs>

      {related.length > 0 && (
        <section className="section">
          <header className="section-head">
            <h2>You might also like</h2>
          </header>
          <ProductGrid products={related} />
        </section>
      )}
    </div>
  );
}
