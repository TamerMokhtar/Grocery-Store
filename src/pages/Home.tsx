import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import { ProductGrid } from '../components/product/ProductGrid';
import { ButtonLink } from '../components/ui/Button';
import { ProductSkeletons } from '../components/ui/Feedback';
import { Icon, type IconName } from '../components/ui/Icon';
import { categories, categoryMeta } from '../data/categories';
import { resetFilters, setCategory } from '../features/filters/filtersSlice';
import { selectDeals, selectProductsStatus, selectTopRated } from '../features/products/selectors';
import { availableCouponCodes } from '../patterns/factory/couponFactory';

const perks: { icon: IconName; title: string; text: string }[] = [
  { icon: 'truck', title: 'Free delivery', text: 'On every order over $50' },
  { icon: 'leaf', title: 'Farm fresh', text: 'Sourced daily from local growers' },
  { icon: 'tag', title: 'Weekly deals', text: `Try code ${availableCouponCodes[0]} at checkout` },
  { icon: 'shield', title: 'Freshness promise', text: 'Not happy? We make it right' },
];

export default function Home() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const status = useAppSelector(selectProductsStatus);
  const deals = useAppSelector(selectDeals);
  const topRated = useAppSelector(selectTopRated);
  const loading = status === 'idle' || status === 'loading';

  const browseCategory = (category: (typeof categories)[number]) => {
    dispatch(resetFilters());
    dispatch(setCategory(category));
    navigate('/shop');
  };

  return (
    <>
      <section className="hero">
        <div className="container hero-inner">
          <div className="hero-copy">
            <span className="eyebrow">
              <Icon name="leaf" size={14} /> Fresh · Local · Fast
            </span>
            <h1>
              Groceries that taste like they <em>just got picked</em>.
            </h1>
            <p>
              Stock your kitchen with crisp produce, warm bakery bread and pantry essentials – delivered to your door
              in as little as two hours.
            </p>
            <div className="hero-cta">
              <ButtonLink to="/shop" size="lg" variant="accent">
                Start shopping <Icon name="arrow" size={18} />
              </ButtonLink>
              <ButtonLink to="/learn" size="lg" variant="outline">
                Explore the patterns
              </ButtonLink>
            </div>
          </div>
          <div className="hero-art" aria-hidden="true">
            {['🥑', '🍓', '🥕', '🍞', '🧀', '🍊'].map((emoji, i) => (
              <span key={emoji} className={`float float-${i}`}>
                {emoji}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="container perks" aria-label="Why FreshCart">
        {perks.map((perk) => (
          <div key={perk.title} className="perk">
            <span className="perk-icon">
              <Icon name={perk.icon} size={22} />
            </span>
            <div>
              <strong>{perk.title}</strong>
              <span className="muted">{perk.text}</span>
            </div>
          </div>
        ))}
      </section>

      <section className="container section">
        <header className="section-head">
          <h2>Shop by category</h2>
        </header>
        <div className="category-grid">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              className="category-tile"
              style={{ ['--tint' as string]: categoryMeta[category].tint }}
              onClick={() => browseCategory(category)}
            >
              <span className="category-emoji">{categoryMeta[category].emoji}</span>
              <strong>{category}</strong>
              <span className="muted">{categoryMeta[category].blurb}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="container section">
        <header className="section-head">
          <h2>Deals of the day</h2>
          <ButtonLink to="/shop" variant="ghost" size="sm">
            See all <Icon name="arrow" size={16} />
          </ButtonLink>
        </header>
        {loading ? <ProductSkeletons count={4} /> : <ProductGrid products={deals} />}
      </section>

      <section className="container section promo">
        <div className="promo-card">
          <div>
            <span className="eyebrow light">Limited time</span>
            <h2>Take 10% off your first basket</h2>
            <p>Use code <strong>FRESH10</strong> in your cart. Spend $60+ and unlock <strong>BIGBASKET</strong> for 15% off.</p>
          </div>
          <div className="promo-emoji" aria-hidden="true">
            🛒
          </div>
        </div>
      </section>

      <section className="container section">
        <header className="section-head">
          <h2>Customer favourites</h2>
        </header>
        {loading ? <ProductSkeletons count={8} /> : <ProductGrid products={topRated} />}
      </section>
    </>
  );
}
