import { Outlet } from 'react-router-dom';
import { Toaster } from 'sonner';
import TopBar from '@/layouts/navigation/TopBar';
import Navbar from '@/layouts/navigation/Navbar';
import Footer from '@/layouts/navigation/Footer';
import { PublicProfileProvider } from '@/context/app/PublicProfileContext';

export default function MainLayout({ children }) {
  return (
    <PublicProfileProvider>
      <div className="min-h-screen flex flex-col bg-[#f4faf7] text-[#0a4738]">
        <TopBar />
        <Navbar />
        <main className="flex-1">
          {children || <Outlet />}
        </main>
        <Footer />
        <Toaster
          position="top-right"
          richColors
          closeButton
          toastOptions={{
            style: {
              fontFamily: 'Inter, sans-serif',
            },
          }}
        />
      </div>
    </PublicProfileProvider>
  );
}
