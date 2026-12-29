'use client';

import React from 'react';
import Header from './Header';
import MobileFooter from './MobileFooter';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {/* Header */}
      <Header />

      {/* Main Content */}
      <main id="main-content" className="flex-1 pb-16 md:pb-0" role="main" tabIndex={-1}>
        {children}
      </main>

      {/* Mobile Footer - Only visible on mobile */}
      <MobileFooter />
    </div>
  );
};

export default Layout;
