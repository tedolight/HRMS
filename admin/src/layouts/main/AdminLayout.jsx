import React, { useState } from 'react';
import Sidebar from '../navigation/Sidebar';
import Header from '../navigation/Header';

export const AdminLayout = ({
  children,
  activePath = '/',
  onNavigate,
}) => {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#f4faf7] text-[#0a4738] font-sans antialiased">
      {/* Sidebar Navigation */}
      <Sidebar
        activePath={activePath}
        onNavigate={onNavigate}
        isMobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
      />

      {/* Workspace Area: Margin left matching sidebar width */}
      <div className="lg:ml-[252px] min-w-0 flex flex-col min-h-screen">
        <Header
          onToggleSidebar={() => setMobileSidebarOpen(true)}
          onNavigate={onNavigate}
        />

        <main className="flex-1 p-5 sm:p-7 max-w-[1660px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
