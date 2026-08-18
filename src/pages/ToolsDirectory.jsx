import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronRight, Home as HomeIcon } from 'lucide-react';
import { TOOLS, CATEGORIES } from '../data/registry';
import ToolCard from '../components/ToolCard';
import SEO from '../components/SEO';

export default function ToolsDirectory() {
  return (
    <div className="space-y-8">
      <SEO 
        title="Tools Directory" 
        description="Browse all available tools on AlbedO Forge by category. Easily search for GPA calculators, code formatters, and utility converters."
        keywords={['all tools', 'tool index', 'directory', 'calculators', 'generators']}
      />

      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-gray-550 dark:text-gray-400 font-medium">
        <Link to="/" className="hover:text-blue-600 flex items-center gap-1 transition-colors">
          <HomeIcon className="w-3.5 h-3.5" />
          Home
        </Link>
        <ChevronRight className="w-3 h-3 text-gray-400" />
        <span className="text-gray-900 dark:text-white font-semibold">Tools</span>
      </nav>

      {/* Hero Header */}
      <div className="border-b border-gray-200 dark:border-gray-800 pb-4">
        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white font-mono">
          All Utilities
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 max-w-xl">
          A listing of all interactive, client-side tools registered on AlbedO Forge. Use the search on the home page or scroll below.
        </p>
      </div>

      {/* Directory Grid */}
      <div className="space-y-12">
        {Object.values(CATEGORIES).map((cat) => {
          const catTools = TOOLS.filter(t => t.category === cat.id);
          if (catTools.length === 0) return null;

          return (
            <div key={cat.id} className="space-y-4">
              <div className="flex items-center justify-between border-b border-gray-200 dark:border-gray-800 pb-2">
                <div>
                  <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2 font-mono">
                    <span className="w-1 h-5 bg-blue-500 rounded-full"></span>
                    {cat.name}
                  </h2>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {cat.description}
                  </p>
                </div>
                <Link
                  to={`/tools/${cat.id}`}
                  className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
                >
                  View Category <ArrowRight className="w-3 h-3" />
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {catTools.map((tool) => (
                  <ToolCard key={tool.id} tool={tool} />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
