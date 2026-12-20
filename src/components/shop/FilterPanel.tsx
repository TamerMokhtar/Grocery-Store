import { useAppDispatch, useAppSelector } from '../../app/hooks';
import {
  MAX_PRICE,
  resetFilters,
  setCategory,
  setMaxPrice,
  toggleOnSale,
  toggleOrganic,
} from '../../features/filters/filtersSlice';
import { categories, categoryMeta } from '../../data/categories';
import { selectFilters } from '../../features/products/selectors';
import { formatCurrency } from '../../utils/money';
import { Button } from '../ui/Button';

export function FilterPanel() {
  const dispatch = useAppDispatch();
  const filters = useAppSelector(selectFilters);

  return (
    <aside className="filters" aria-label="Filters">
      <section>
        <h3>Category</h3>
        <ul className="filter-list">
          {(['All', ...categories] as const).map((c) => (
            <li key={c}>
              <button
                type="button"
                className={filters.category === c ? 'filter-chip active' : 'filter-chip'}
                aria-pressed={filters.category === c}
                onClick={() => dispatch(setCategory(c))}
              >
                <span aria-hidden="true">{c === 'All' ? '🛒' : categoryMeta[c].emoji}</span> {c}
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h3>
          Max price <span className="muted">{formatCurrency(filters.maxPrice)}</span>
        </h3>
        <input
          type="range"
          min={1}
          max={MAX_PRICE}
          step={1}
          value={filters.maxPrice}
          aria-label="Maximum price"
          onChange={(e) => dispatch(setMaxPrice(Number(e.target.value)))}
        />
      </section>

      <section>
        <h3>Preferences</h3>
        <label className="check">
          <input type="checkbox" checked={filters.organicOnly} onChange={() => dispatch(toggleOrganic())} />
          <span>Organic only</span>
        </label>
        <label className="check">
          <input type="checkbox" checked={filters.onSaleOnly} onChange={() => dispatch(toggleOnSale())} />
          <span>On sale</span>
        </label>
      </section>

      <Button variant="outline" block onClick={() => dispatch(resetFilters())}>
        Reset filters
      </Button>
    </aside>
  );
}
