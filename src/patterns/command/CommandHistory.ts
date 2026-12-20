/**
 * COMMAND PATTERN
 * ---------------
 * Every user action on the cart is wrapped in an object that knows how to
 * `execute()` itself *and* how to `undo()` itself. The history keeps two stacks,
 * which is all you need for undo / redo.
 *
 * The history is also an observable store (subscribe + getSnapshot) so React can
 * read it with `useSyncExternalStore` – no Redux needed for UI-only bookkeeping.
 */
export interface Command {
  readonly label: string;
  execute(): void;
  undo(): void;
}

export interface HistoryState {
  canUndo: boolean;
  canRedo: boolean;
  undoLabel: string | null;
  redoLabel: string | null;
}

export class CommandHistory {
  private undoStack: Command[] = [];
  private redoStack: Command[] = [];
  private listeners = new Set<() => void>();
  private state: HistoryState = this.computeState();

  constructor(private readonly limit = 50) {}

  run(command: Command): void {
    command.execute();
    this.undoStack.push(command);
    if (this.undoStack.length > this.limit) this.undoStack.shift();
    this.redoStack = []; // a new action invalidates the redo branch
    this.publish();
  }

  undo(): void {
    const command = this.undoStack.pop();
    if (!command) return;
    command.undo();
    this.redoStack.push(command);
    this.publish();
  }

  redo(): void {
    const command = this.redoStack.pop();
    if (!command) return;
    command.execute();
    this.undoStack.push(command);
    this.publish();
  }

  clear(): void {
    this.undoStack = [];
    this.redoStack = [];
    this.publish();
  }

  // --- external-store API for useSyncExternalStore (arrow fns keep `this`) ---
  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  getSnapshot = (): HistoryState => this.state;

  private computeState(): HistoryState {
    const lastUndo = this.undoStack[this.undoStack.length - 1];
    const lastRedo = this.redoStack[this.redoStack.length - 1];
    return {
      canUndo: !!lastUndo,
      canRedo: !!lastRedo,
      undoLabel: lastUndo?.label ?? null,
      redoLabel: lastRedo?.label ?? null,
    };
  }

  private publish(): void {
    this.state = this.computeState(); // new object identity => React re-renders
    this.listeners.forEach((l) => l());
  }
}
