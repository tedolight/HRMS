import MainLayout from '@/layouts/main/MainLayout';
import AppRoutes from '@/routes/config/AppRoutes';

/**
 * Root App component.
 * Sets up the layout (TopBar, Navbar, Footer) and page routes.
 */
export default function App() {
  return (
    <MainLayout>
      <AppRoutes />
    </MainLayout>
  );
}
