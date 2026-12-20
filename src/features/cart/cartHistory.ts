import { CommandHistory } from '../../patterns/command/CommandHistory';

/** One undo/redo history for the whole cart (module scope = Singleton). */
export const cartHistory = new CommandHistory(50);
