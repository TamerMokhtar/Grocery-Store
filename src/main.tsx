import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { store } from './app/store';
import { ThemeProvider } from './context/ThemeContext';
import { registerToastBridge } from './features/toasts/toastBridge';
import './styles/global.css';

// Wire the Observer subscriptions once, outside React, so StrictMode can't double-subscribe.
registerToastBridge(store.dispatch);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Provider store={store}>
      <ThemeProvider>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </ThemeProvider>
    </Provider>
  </StrictMode>,
);
