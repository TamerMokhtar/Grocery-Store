/**
 * Concrete COMMANDS for the cart. Each one remembers what it needs to reverse itself.
 * They talk to Redux through a tiny "ports" object, so they stay easy to unit-test.
 */
import type { Command } from '../../patterns/command/CommandHistory';
import { addItem, clearCart, restoreCart, setQuantity } from './cartSlice';

export interface CartPorts {
  dispatch: (action: ReturnType<typeof addItem | typeof setQuantity | typeof restoreCart | typeof clearCart>) => unknown;
  getItems: () => Record<string, number>;
}

export interface ProductRef {
  id: string;
  name: string;
  stock: number;
}

export class AddToCartCommand implements Command {
  readonly label: string;
  private previous = 0;

  constructor(
    private readonly ports: CartPorts,
    private readonly product: ProductRef,
    private readonly quantity: number,
  ) {
    this.label = `add ${product.name}`;
  }

  execute(): void {
    this.previous = this.ports.getItems()[this.product.id] ?? 0;
    this.ports.dispatch(addItem({ productId: this.product.id, quantity: this.quantity, max: this.product.stock }));
  }

  undo(): void {
    this.ports.dispatch(setQuantity({ productId: this.product.id, quantity: this.previous }));
  }
}

export class SetQuantityCommand implements Command {
  readonly label: string;
  private previous = 0;

  constructor(
    private readonly ports: CartPorts,
    private readonly product: ProductRef,
    private readonly quantity: number,
  ) {
    this.label = quantity <= 0 ? `remove ${product.name}` : `change ${product.name} to ${quantity}`;
  }

  execute(): void {
    this.previous = this.ports.getItems()[this.product.id] ?? 0;
    this.ports.dispatch(
      setQuantity({ productId: this.product.id, quantity: Math.min(this.quantity, this.product.stock) }),
    );
  }

  undo(): void {
    this.ports.dispatch(setQuantity({ productId: this.product.id, quantity: this.previous }));
  }
}

export class ClearCartCommand implements Command {
  readonly label = 'clear cart';
  private snapshot: Record<string, number> = {};

  constructor(private readonly ports: CartPorts) {}

  execute(): void {
    this.snapshot = { ...this.ports.getItems() };
    this.ports.dispatch(clearCart());
  }

  undo(): void {
    this.ports.dispatch(restoreCart(this.snapshot));
  }
}
