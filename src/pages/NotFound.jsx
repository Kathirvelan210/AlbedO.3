import React from 'react';
import { Link } from 'react-router-dom';
import { HelpCircle, Home, Grid } from 'lucide-react';
import SEO from '../components/SEO';

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4 py-16">
      <SEO 
        title="404 - Page Not Found" 
        description="The page you are looking for does not exist or has been moved."
        noindex={true}
      />
      
      <div className="bg-blue-50 dark:bg-blue-950/20 p-4 rounded-full mb-6 animate-bounce">
        <HelpCircle className="w-12 h-12 text-blue-600 dark:text-blue-400" />
      </div>

      <h1 className="text-4xl font-extrabold text-gray-900 dark:text-white font-mono tracking-tight mb-2">
        404 Page Not Found
      </h1>
      
      <p className="text-gray-550 dark:text-gray-400 max-w-md text-sm leading-relaxed mb-8">
        The link you followed may be broken, or the page has been moved or deleted. All our calculation utilities are safe and sound!
      </p>

      <div className="flex flex-col sm:flex-row gap-3">
        <Link 
          to="/" 
          className="btn-primary py-2 px-5 text-xs font-semibold flex items-center justify-center gap-2"
        >
          <Home className="w-4 h-4" /> Go to Homepage
        </Link>
        <Link 
          to="/tools" 
          className="btn-secondary py-2 px-5 text-xs font-semibold flex items-center justify-center gap-2"
        >
          <Grid className="w-4 h-4" /> Browse All Tools
        </Link>
      </div>
    </div>
  );
}
