import { useState } from 'react';

interface Concept {
  name: string;
  kind: 'Design pattern' | 'State management' | 'React pattern';
  what: string;
  where: string[];
  why: string;
}

const concepts: Concept[] = [
  {
    name: 'Strategy',
    kind: 'Design pattern',
    what: 'Interchangeable algorithms behind one interface.',
    where: ['patterns/strategy/discountStrategies.ts', 'patterns/strategy/sortStrategies.ts'],
    why: 'Coupons and sort orders can be added without touching calculator or selector code.',
  },
  {
    name: 'Decorator',
    kind: 'Design pattern',
    what: 'Wrap an object to add behaviour while keeping its interface.',
    where: ['patterns/decorator/priceCalculator.ts'],
    why: 'Discount → shipping → tax are stacked layers around a base calculator.',
  },
  {
    name: 'Factory',
    kind: 'Design pattern',
    what: 'Create the right object from a key, hiding the concrete class.',
    where: ['patterns/factory/couponFactory.ts', 'patterns/factory/paymentFactory.ts', 'app/store.ts (setupStore)'],
    why: 'Callers say "FRESH10" or "paypal"; one place decides which class runs.',
  },
  {
    name: 'Observer (pub/sub)',
    kind: 'Design pattern',
    what: 'Publishers emit events; subscribers react without being coupled to them.',
    where: ['patterns/observer/EventBus.ts', 'app/middleware.ts', 'features/toasts/toastBridge.ts'],
    why: 'Adding to cart shows a toast, but the cart never imports toast code.',
  },
  {
    name: 'Command',
    kind: 'Design pattern',
    what: 'Wrap an action as an object with execute() and undo().',
    where: ['patterns/command/CommandHistory.ts', 'features/cart/commands.ts'],
    why: 'Powers undo / redo on the cart page, including “undo clear cart”.',
  },
  {
    name: 'Facade',
    kind: 'Design pattern',
    what: 'One simple method that coordinates several subsystems.',
    where: ['patterns/facade/CheckoutFacade.ts'],
    why: 'placeOrder() validates, prices, charges, builds the order and emits an event.',
  },
  {
    name: 'Singleton + Adapter',
    kind: 'Design pattern',
    what: 'One shared instance that wraps an awkward API behind a friendly one.',
    where: ['services/StorageService.ts'],
    why: 'Typed JSON persistence on top of localStorage that never throws.',
  },
  {
    name: 'Repository + Dependency Injection',
    kind: 'Design pattern',
    what: 'Hide where data comes from; hand dependencies in instead of importing them.',
    where: ['repositories/ProductRepository.ts', 'app/services.ts', 'features/state.test.ts'],
    why: 'Swap the mock for a real API – or a zero-latency fake in tests – with no other changes.',
  },
  {
    name: 'Middleware (Chain of Responsibility)',
    kind: 'Design pattern',
    what: 'Each handler in a chain can act on a request, then pass it on.',
    where: ['app/middleware.ts'],
    why: 'Persistence and event publishing happen outside the pure reducers.',
  },
  {
    name: 'Redux Toolkit slices',
    kind: 'State management',
    what: 'Reducers + actions in one file, with Immer for “mutating” syntax.',
    where: ['features/*/…Slice.ts'],
    why: 'Predictable, devtools-friendly global state for cart, wishlist, filters, orders, toasts.',
  },
  {
    name: 'Normalized state + entity adapter',
    kind: 'State management',
    what: 'Store entities by id instead of nested arrays.',
    where: ['features/products/productsSlice.ts'],
    why: 'O(1) lookup, no duplicated data. The cart only stores productId → quantity.',
  },
  {
    name: 'Memoized selectors (Reselect)',
    kind: 'State management',
    what: 'Derive data from the store and cache the result.',
    where: ['features/products/selectors.ts', 'features/cart/selectors.ts'],
    why: 'Filtering/sorting and the price breakdown recompute only when their inputs change.',
  },
  {
    name: 'Async thunks',
    kind: 'State management',
    what: 'Model loading / success / error for async work.',
    where: ['features/products/productsSlice.ts', 'features/orders/ordersSlice.ts'],
    why: 'Skeletons, retry on error and a disabled checkout button all come from slice status.',
  },
  {
    name: 'Context + useReducer',
    kind: 'State management',
    what: 'Built-in React state sharing for low-frequency values.',
    where: ['context/ThemeContext.tsx'],
    why: 'The light/dark theme doesn’t need Redux’s ceremony.',
  },
  {
    name: 'Local state with useReducer',
    kind: 'State management',
    what: 'Keep state next to the only component that needs it.',
    where: ['pages/Checkout.tsx'],
    why: 'Form values and validation errors are never needed elsewhere.',
  },
  {
    name: 'External store (useSyncExternalStore)',
    kind: 'State management',
    what: 'Subscribe React to any non-React store.',
    where: ['hooks/useCart.ts', 'patterns/command/CommandHistory.ts'],
    why: 'The undo/redo history lives outside Redux but still re-renders the UI correctly.',
  },
  {
    name: 'Container / Presentational',
    kind: 'React pattern',
    what: 'Separate “how it works” from “how it looks”.',
    where: ['components/product/ProductCard.tsx', 'components/product/ProductCardContainer.tsx'],
    why: 'ProductCard is a pure, memoized view that is easy to test or reuse.',
  },
  {
    name: 'Compound components',
    kind: 'React pattern',
    what: 'Related components sharing implicit state through Context.',
    where: ['components/ui/Tabs.tsx', 'pages/ProductDetail.tsx'],
    why: 'Flexible markup: <Tabs.List>, <Tabs.Tab>, <Tabs.Panel> with no prop drilling.',
  },
  {
    name: 'Custom hooks',
    kind: 'React pattern',
    what: 'Package stateful logic into reusable functions.',
    where: ['hooks/useCart.ts', 'hooks/useDebounce.ts', 'app/hooks.ts'],
    why: 'Components get a small API and stay free of plumbing.',
  },
  {
    name: 'Code splitting + error boundary',
    kind: 'React pattern',
    what: 'Load pages on demand; contain render errors.',
    where: ['App.tsx', 'components/ErrorBoundary.tsx'],
    why: 'Smaller first load and a graceful fallback instead of a white screen.',
  },
];

const kinds = ['All', 'Design pattern', 'State management', 'React pattern'] as const;

export default function Learn() {
  const [kind, setKind] = useState<(typeof kinds)[number]>('All');
  const visible = concepts.filter((c) => kind === 'All' || c.kind === kind);

  return (
    <div className="container page">
      <header className="page-head">
        <div>
          <h1>Patterns in this project</h1>
          <p className="muted">
            Every concept below is used by the app you’re clicking through. Open the listed files and trace how a click
            travels through the code.
          </p>
        </div>
      </header>

      <div className="chip-row" role="group" aria-label="Filter concepts">
        {kinds.map((k) => (
          <button
            key={k}
            type="button"
            className={k === kind ? 'filter-chip active' : 'filter-chip'}
            aria-pressed={k === kind}
            onClick={() => setKind(k)}
          >
            {k}
          </button>
        ))}
      </div>

      <div className="concept-grid">
        {visible.map((c) => (
          <article key={c.name} className="card concept">
            <span className={`kind kind-${c.kind.split(' ')[0].toLowerCase()}`}>{c.kind}</span>
            <h2>{c.name}</h2>
            <p>{c.what}</p>
            <p className="muted">{c.why}</p>
            <ul className="file-list">
              {c.where.map((f) => (
                <li key={f}>
                  <code>src/{f}</code>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </div>
  );
}
