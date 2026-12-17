import MainLayout from '@/layouts/main/MainLayout';
import AppRoutes from '@/routes/config/AppRoutes';
import { PublicNotificationsProvider } from '@/context/app/PublicNotificationsContext';

/**
 * Root App component.
 * Sets up the layout (TopBar, Navbar, Footer) and page routes.
 */
export default function App() {
  return (
    <PublicNotificationsProvider>
      <MainLayout>
        <AppRoutes />
      </MainLayout>
    </PublicNotificationsProvider>
  );
}
