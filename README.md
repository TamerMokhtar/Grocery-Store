# FreshCart – Grocery Store (educational front end)

A complete e-commerce front end – browse, filter, wishlist, cart with undo/redo, coupons, checkout and order
confirmation – built to **teach design patterns and state management** in a realistic app.
Stack: **React 18 · TypeScript · Vite · Redux Toolkit · React Router · plain CSS (light/dark theme)**.

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # 19 unit tests (patterns + state)
npm run build      # typecheck + production build (pages are code-split)
```

Try these coupon codes in the cart: `FRESH10`, `SAVE5`, `BIGBASKET` (needs $60+).
At checkout, card `4000 0000 0000 0002` simulates a declined payment.
The in-app **Patterns** page (`/learn`) lists every concept below with its file locations.

## Architecture

```
src/
  app/            store (setupStore factory), rootReducer, middleware, DI container, typed hooks
  features/       Redux slices + selectors per domain: products, filters, cart, wishlist, orders, toasts
  patterns/       framework-free pattern implementations (strategy, decorator, factory, observer, command, facade)
  services/       StorageService (Singleton + Adapter over localStorage)
  repositories/   ProductRepository interface + mock implementation
  context/        ThemeContext (Context + useReducer)
  hooks/          useCart (façade hook), useDebounce
  components/     ui/ (design system), layout/, product/, cart/, shop/
  pages/          route components (lazy-loaded)
  styles/         global.css – CSS-variable design tokens, dark theme
```

Data flow: `component → useCart() → Command → dispatch → reducer → memoized selector → component`.
Side effects (persistence, domain events) live in middleware, never in reducers.

## Design patterns

| Pattern | Where | What it does here |
|---|---|---|
| Strategy | `patterns/strategy/*` | Interchangeable discount rules and sort orders |
| Decorator | `patterns/decorator/priceCalculator.ts` | `Tax(Shipping(Discount(Base)))` price pipeline |
| Factory | `patterns/factory/*`, `setupStore` | Coupon code → strategy; payment id → processor; store factory for tests |
| Observer | `patterns/observer/EventBus.ts`, `features/toasts/toastBridge.ts` | Cart/wishlist/order events become toasts without coupling |
| Command | `patterns/command/*`, `features/cart/commands.ts` | Cart undo / redo (including "undo clear cart") |
| Facade | `patterns/facade/CheckoutFacade.ts` | One `placeOrder()` over validation, pricing, payment, events |
| Singleton + Adapter | `services/StorageService.ts` | One typed, non-throwing wrapper over `localStorage` |
| Repository + DI | `repositories/`, `app/services.ts` | Data source hidden behind an interface; injected into thunks |
| Middleware (Chain of Responsibility) | `app/middleware.ts` | Persistence and event publishing |
| Null Object | `NoDiscount` | Unknown coupon = a strategy that discounts 0 (no null checks) |

## State management – what goes where

| Kind of state | Tool | Example |
|---|---|---|
| Shared, changes often, benefits from devtools | Redux Toolkit slices | cart, wishlist, filters, orders, toasts |
| Server-like data | `createEntityAdapter` + `createAsyncThunk` | products (normalized, with loading/error status) |
| Derived data | Memoized selectors (`createSelector`) | visible products, cart lines, price breakdown |
| Rarely-changing app config | Context + `useReducer` | theme |
| Belongs to one screen | `useReducer` / `useState` | checkout form + validation |
| Non-Redux store consumed by React | `useSyncExternalStore` | command history (undo/redo availability) |

Rule of thumb: store the **minimum** (the cart holds only `productId → quantity`) and **derive** everything else.

## React patterns

Container / presentational (`ProductCard` + `ProductCardContainer`), compound components (`Tabs`),
custom hooks, controlled components (`QuantityStepper`), error boundary, route-level code splitting, a11y basics
(skip link, labelled controls, `aria-live` regions, focus styles, reduced-motion support).

## Suggested exercises

1. Add a `BuyOneGetOneDiscount` strategy and register `BOGO` in `couponFactory.ts` – nothing else should need to change.
2. Add an `HttpProductRepository` and swap it in `app/services.ts`.
3. Add a "gift wrap" `CalculatorDecorator` and insert it into `buildCalculator`.
4. Persist undo history per session, or add a `MoveToWishlistCommand`.
5. Write a Redux listener-middleware version of the toast bridge and compare it with the EventBus approach.
