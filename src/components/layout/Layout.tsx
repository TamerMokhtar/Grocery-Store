import { Suspense, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { ErrorBoundary } from '../ErrorBoundary';
import { Spinner } from '../ui/Feedback';
import { Footer } from './Footer';
import { Header } from './Header';
import { Toaster } from './Toaster';

export function Layout() {
  const { pathname } = useLocation();
  // Braces matter: an effect must return nothing or a cleanup function, never `scrollTo()`'s return value.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Header />
      <main id="main">
        <ErrorBoundary>
          <Suspense fallback={<Spinner />}>
            <Outlet />
          </Suspense>
        </ErrorBoundary>
      </main>
      <Footer />
      <Toaster />
    </>
  );
}
