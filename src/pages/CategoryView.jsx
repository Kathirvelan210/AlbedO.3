import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { ChevronRight, Home as HomeIcon } from 'lucide-react';
import { TOOLS, CATEGORIES } from '../data/registry';
import ToolCard from '../components/ToolCard';
import SEO from '../components/SEO';

export default function CategoryView() {
  const { categoryId } = useParams();
  const category = CATEGORIES[categoryId];

  if (!category) {
    return (
      <div className="text-center py-20 space-y-4">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white font-mono">Category Not Found</h2>
        <p className="text-sm text-gray-500">The requested tool category does not exist.</p>
        <Link to="/tools" className="btn-primary mt-4">
          View All Tools
        </Link>
      </div>
    );
  }

  const categoryTools = TOOLS.filter(t => t.category === categoryId);

  return (
    <div className="space-y-8">
      <SEO 
        title={category.name} 
        description={category.description}
        keywords={[category.name, categoryId, 'online tools', 'browser-side calculations']}
      />

      {/* Breadcrumbs */}
      <nav className="flex items-center gap-2 text-xs text-gray-550 dark:text-gray-400 font-medium">
        <Link to="/" className="hover:text-blue-600 flex items-center gap-1 transition-colors">
          <HomeIcon className="w-3.5 h-3.5" />
          Home
        </Link>
        <ChevronRight className="w-3 h-3 text-gray-400" />
        <Link to="/tools" className="hover:text-blue-600 transition-colors">
          Tools
        </Link>
        <ChevronRight className="w-3 h-3 text-gray-400" />
        <span className="text-gray-900 dark:text-white font-semibold">{category.name}</span>
      </nav>

      {/* Category Header */}
      <div className="border-b border-gray-200 dark:border-gray-800 pb-4">
        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white font-mono">
          {category.name}
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 max-w-xl">
          {category.description}
        </p>
      </div>

      {/* Tool List */}
      {categoryTools.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {categoryTools.map((tool) => (
            <ToolCard key={tool.id} tool={tool} />
          ))}
        </div>
      ) : (
        <div className="text-center py-12 text-gray-400 dark:text-gray-650">
          No tools are currently registered in this category.
        </div>
      )}
    </div>
  );
}
