import { useAppDispatch, useAppSelector } from '../app/hooks';
import { ProductGrid } from '../components/product/ProductGrid';
import { FilterPanel } from '../components/shop/FilterPanel';
import { Button } from '../components/ui/Button';
import { EmptyState, ProductSkeletons } from '../components/ui/Feedback';
import { resetFilters, setSort } from '../features/filters/filtersSlice';
import { fetchProducts } from '../features/products/productsSlice';
import {
  selectFilters,
  selectProductsError,
  selectProductsStatus,
  selectVisibleProducts,
} from '../features/products/selectors';
import { sortOptions, type SortKey } from '../patterns/strategy/sortStrategies';

export default function Shop() {
  const dispatch = useAppDispatch();
  const status = useAppSelector(selectProductsStatus);
  const error = useAppSelector(selectProductsError);
  const products = useAppSelector(selectVisibleProducts);
  const { sort, category, search } = useAppSelector(selectFilters);

  const loading = status === 'idle' || status === 'loading';
  const title = search ? `Results for “${search}”` : category === 'All' ? 'All groceries' : category;

  return (
    <div className="container page">
      <header className="page-head">
        <div>
          <h1>{title}</h1>
          {status === 'succeeded' && (
            <p className="muted" aria-live="polite">
              {products.length} {products.length === 1 ? 'product' : 'products'}
            </p>
          )}
        </div>
        <label className="select-label">
          <span className="muted">Sort by</span>
          <select value={sort} onChange={(e) => dispatch(setSort(e.target.value as SortKey))}>
            {sortOptions.map((o) => (
              <option key={o.key} value={o.key}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
      </header>

      <div className="shop-layout">
        <FilterPanel />
        <div>
          {loading && <ProductSkeletons />}
          {status === 'failed' && (
            <EmptyState emoji="😕" title="We couldn't load the products" message={error ?? 'Please try again.'}>
              <Button onClick={() => dispatch(fetchProducts())}>Try again</Button>
            </EmptyState>
          )}
          {status === 'succeeded' &&
            (products.length === 0 ? (
              <EmptyState emoji="🔍" title="Nothing matches" message="Try removing a filter or searching for something else.">
                <Button onClick={() => dispatch(resetFilters())}>Reset filters</Button>
              </EmptyState>
            ) : (
              <ProductGrid products={products} />
            ))}
        </div>
      </div>
    </div>
  );
}
