'use client';

import { useState } from 'react';
import Header from '@/app/components/Header';
import Sidebar from '@/app/components/Sidebar';
import { AuthProvider } from '@/app/contexts/AuthContext';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleMenuToggle = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const handleMenuClose = () => {
    setIsMobileMenuOpen(false);
  };

  return (
    <AuthProvider>
      <div className="dashboard-grid min-h-screen-vh bg-gray-50">
        <Header 
          className="dashboard-header" 
          onMenuToggle={handleMenuToggle}
          isMobileMenuOpen={isMobileMenuOpen}
        />
        <Sidebar 
          className="dashboard-sidebar" 
          isOpen={isMobileMenuOpen}
          onClose={handleMenuClose}
        />
        <main className="dashboard-main container-fluid overflow-auto">
          <div className="container-constrained py-lg-em">
            {children}
          </div>
        </main>
      </div>
    </AuthProvider>
  );
}