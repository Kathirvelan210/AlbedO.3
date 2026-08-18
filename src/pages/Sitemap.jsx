import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, FileText, Wrench, ChevronRight } from 'lucide-react';
import { TOOLS, CATEGORIES } from '../data/registry';
import SEO from '../components/SEO';

export default function Sitemap() {
  const legalPages = [
    { label: 'About Us', to: '/about' },
    { label: 'Contact', to: '/contact' },
    { label: 'Privacy Policy', to: '/privacy' },
    { label: 'Terms of Service', to: '/terms' },
    { label: 'Cookie Statement', to: '/cookies' },
    { label: 'Disclaimer', to: '/disclaimer' }
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-8 py-6">
      <SEO 
        title="Sitemap" 
        description="A complete visual directory of all tools, pages, and categories available on AlbedO Forge."
        keywords={['sitemap', 'site directory', 'pages index', 'albedoforge tools links']}
      />

      <div className="border-b border-gray-200 dark:border-gray-800 pb-4">
        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white font-mono flex items-center gap-2">
          <Compass className="w-6 h-6 text-blue-500" /> HTML Sitemap
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          A comprehensive directory index of all pages published on AlbedO Forge.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4">
        {/* Utilities Categories */}
        <div className="space-y-6">
          <h2 className="text-sm font-bold text-gray-900 dark:text-white font-mono uppercase tracking-wider flex items-center gap-1.5 border-b border-gray-100 dark:border-gray-800 pb-2">
            <Wrench className="w-4 h-4 text-blue-500" /> Tool Utilities
          </h2>

          <div className="space-y-4">
            {Object.values(CATEGORIES).map((cat) => {
              const catTools = TOOLS.filter(t => t.category === cat.id);
              return (
                <div key={cat.id} className="space-y-2">
                  <Link
                    to={`/tools/${cat.id}`}
                    className="text-xs font-bold text-blue-650 dark:text-blue-400 hover:underline flex items-center gap-1"
                  >
                    {cat.name} <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                  <ul className="space-y-1.5 pl-4 border-l border-gray-200 dark:border-gray-800">
                    {catTools.map((tool) => (
                      <li key={tool.id}>
                        <Link
                          to={tool.route}
                          className="text-xs text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                        >
                          {tool.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>

        {/* Company & Legal Pages */}
        <div className="space-y-6">
          <h2 className="text-sm font-bold text-gray-900 dark:text-white font-mono uppercase tracking-wider flex items-center gap-1.5 border-b border-gray-100 dark:border-gray-800 pb-2">
            <FileText className="w-4 h-4 text-emerald-500" /> Information & Legal
          </h2>

          <ul className="space-y-2.5">
            {legalPages.map((page) => (
              <li key={page.to}>
                <Link
                  to={page.to}
                  className="text-xs font-semibold text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors flex items-center gap-1"
                >
                  <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
                  {page.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
