import { Suspense } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import routes from './routes';
import PageTransition from '@/components/common/PageTransition';

function PageLoader() {
  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 border-4 border-[#0d6b52]/20 border-t-[#0d6b52] rounded-full animate-spin" />
        <p className="text-xs text-[#516d63] font-medium tracking-wide">
          Loading portal content…
        </p>
      </div>
    </div>
  );
}

export default function AppRoutes() {
  const location = useLocation();

  return (
    <Suspense fallback={<PageLoader />}>
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          {routes.map(({ path, element: Element }) => (
            <Route
              key={path}
              path={path}
              element={
                <PageTransition>
                  <Element />
                </PageTransition>
              }
            />
          ))}
        </Routes>
      </AnimatePresence>
    </Suspense>
  );
}
