import { useAppSelector } from '../app/hooks';
import { ProductGrid } from '../components/product/ProductGrid';
import { EmptyState, Spinner } from '../components/ui/Feedback';
import { selectProductEntities, selectProductsStatus } from '../features/products/selectors';
import type { Product } from '../types';

export default function Wishlist() {
  const ids = useAppSelector((s) => s.wishlist.ids);
  const entities = useAppSelector(selectProductEntities);
  const status = useAppSelector(selectProductsStatus);

  if (status === 'idle' || status === 'loading') return <Spinner />;
  const products = ids.map((id) => entities[id]).filter((p): p is Product => !!p);

  return (
    <div className="container page">
      <header className="page-head">
        <h1>Your wishlist</h1>
      </header>
      {products.length === 0 ? (
        <EmptyState emoji="💚" title="Nothing saved yet" message="Tap the heart on any product to save it for later." action={{ to: '/shop', label: 'Discover products' }} />
      ) : (
        <ProductGrid products={products} />
      )}
    </div>
  );
}
