import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import AdSlot from '../components/AdSlot';

export default function Layout({ children }) {
  const { pathname } = useLocation();

  // Scroll to top of window when page changes
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="flex flex-col min-h-screen bg-gray-50 dark:bg-slate-950 text-gray-900 dark:text-slate-100 transition-colors duration-150">
      <Header />
      
      {/* Top Banner Area */}
      <div className="px-4 pt-4 sm:px-6 lg:px-8">
        <AdSlot type="top" />
      </div>

      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-4">
        {children}
      </main>

      {/* Bottom Content Area */}
      <div className="px-4 sm:px-6 lg:px-8">
        <AdSlot type="bottom" />
      </div>

      <Footer />
    </div>
  );
}
