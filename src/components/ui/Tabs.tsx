/**
 * COMPOUND COMPONENT PATTERN
 * --------------------------
 * <Tabs>, <Tabs.List>, <Tabs.Tab>, <Tabs.Panel> are separate components that share
 * implicit state through a private Context. Consumers get flexible markup
 * without prop-drilling `activeTab` everywhere.
 */
import { createContext, useContext, useId, useState, type ReactNode } from 'react';

interface TabsContextValue {
  active: string;
  setActive: (id: string) => void;
  baseId: string;
}

const TabsContext = createContext<TabsContextValue | null>(null);

function useTabs(): TabsContextValue {
  const ctx = useContext(TabsContext);
  if (!ctx) throw new Error('Tabs.* components must be rendered inside <Tabs>');
  return ctx;
}

function TabsRoot({ defaultTab, children }: { defaultTab: string; children: ReactNode }) {
  const [active, setActive] = useState(defaultTab);
  const baseId = useId();
  return (
    <TabsContext.Provider value={{ active, setActive, baseId }}>
      <div className="tabs">{children}</div>
    </TabsContext.Provider>
  );
}

function List({ children }: { children: ReactNode }) {
  return (
    <div role="tablist" className="tabs-list">
      {children}
    </div>
  );
}

function Tab({ id, children }: { id: string; children: ReactNode }) {
  const { active, setActive, baseId } = useTabs();
  const selected = active === id;
  return (
    <button
      role="tab"
      type="button"
      id={`${baseId}-tab-${id}`}
      aria-selected={selected}
      aria-controls={`${baseId}-panel-${id}`}
      className={selected ? 'tab active' : 'tab'}
      onClick={() => setActive(id)}
    >
      {children}
    </button>
  );
}

function Panel({ id, children }: { id: string; children: ReactNode }) {
  const { active, baseId } = useTabs();
  if (active !== id) return null;
  return (
    <div role="tabpanel" id={`${baseId}-panel-${id}`} aria-labelledby={`${baseId}-tab-${id}`} className="tabs-panel">
      {children}
    </div>
  );
}

export const Tabs = Object.assign(TabsRoot, { List, Tab, Panel });
