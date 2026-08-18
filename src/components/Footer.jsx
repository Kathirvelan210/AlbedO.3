import React from 'react';
import { Link } from 'react-router-dom';
import { SITE_NAME } from '../config/site';
import logo from '../assets/logo.jpg';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  const categories = [
    { label: 'Developer Tools', to: '/tools/developer' },
    { label: 'Student Tools', to: '/tools/student' },
    { label: 'Utility Tools', to: '/tools/utility' },
    { label: 'Text Tools', to: '/tools/text' },
    { label: 'Color Tools', to: '/tools/color' },
    { label: 'Image Tools', to: '/tools/image' },
    { label: 'Career Tools', to: '/tools/career' }
  ];

  const legal = [
    { label: 'About Us', to: '/about' },
    { label: 'Contact', to: '/contact' },
    { label: 'Privacy Policy', to: '/privacy' },
    { label: 'Terms of Service', to: '/terms' },
    { label: 'Cookie Statement', to: '/cookies' },
    { label: 'Disclaimer', to: '/disclaimer' },
    { label: 'Sitemap', to: '/sitemap' }
  ];

  return (
    <footer className="border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 transition-colors duration-150 py-12 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Logo & Description */}
          <div className="md:col-span-2 space-y-4">
            <Link to="/" className="flex items-center gap-2.5">
              <img src={logo} alt="AlbedO Forge Logo" className="w-6 h-6 rounded object-cover" />
              <span className="font-bold text-lg tracking-tight text-gray-900 dark:text-white font-mono">
                AlbedO<span className="text-blue-500 font-sans font-medium"> Forge</span>
              </span>
            </Link>
            <p className="text-sm text-gray-500 dark:text-gray-400 max-w-sm">
              Free, fast, and privacy-conscious web-based tools processing everything inside your browser. No registration required, zero friction.
            </p>
            <div className="text-xs text-gray-400 dark:text-gray-650">
              <p>Designed for engineers, students, creators, and general daily utility.</p>
            </div>
          </div>

          {/* Categories Links */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-4">
              Categories
            </h3>
            <ul className="space-y-2">
              {categories.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="text-sm text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal / Company Links */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-4">
              Resources
            </h3>
            <ul className="space-y-2">
              {legal.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="text-sm text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Divider & Copyright */}
        <div className="border-t border-gray-200 dark:border-gray-800 mt-8 pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-gray-450 dark:text-gray-500 gap-4">
          <p>© {currentYear} {SITE_NAME}. All rights reserved.</p>
          <p className="flex items-center gap-1.5">
            Privacy-First Client Processing. Your data never leaves your device.
          </p>
        </div>
      </div>
    </footer>
  );
}
