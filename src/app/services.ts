/**
 * DEPENDENCY INJECTION container.
 * Thunks receive these via `getDefaultMiddleware({ thunk: { extraArgument: services } })`
 * instead of importing concrete classes, so tests can pass fakes.
 * (Kept in its own file so thunks can import the `Services` type without a circular import of the store.)
 */
import { CheckoutFacade } from '../patterns/facade/CheckoutFacade';
import { eventBus } from '../patterns/observer/EventBus';
import { MockProductRepository, type ProductRepository } from '../repositories/ProductRepository';

export interface Services {
  productRepository: ProductRepository;
  checkoutFacade: CheckoutFacade;
}

export const services: Services = {
  productRepository: new MockProductRepository(),
  checkoutFacade: new CheckoutFacade(eventBus),
};
