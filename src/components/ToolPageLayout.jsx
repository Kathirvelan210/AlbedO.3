import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Home as HomeIcon, Shield, BookOpen, ListOrdered, AlertTriangle, HelpCircle, LayoutGrid } from 'lucide-react';
import { IconMap } from './Icons';
import { getRelatedTools, CATEGORIES, TOOLS } from '../data/registry';
import SEO from './SEO';
import AdSlot from './AdSlot';
import { trackEvent } from '../utils/analytics';

export default function ToolPageLayout({
  tool,
  privacyNote,
  howItWorks,
  howToUse,
  examples = [],
  commonMistakes = [],
  faq = [],
  intro,
  explanation,
  relatedTools = [],
  children
}) {
  const { id, name, category, route, description, keywords } = tool;
  const cat = CATEGORIES[category];
  
  // Resolve related tools
  const related = relatedTools && relatedTools.length > 0
    ? relatedTools.map(rId => TOOLS.find(t => t.id === rId)).filter(Boolean)
    : getRelatedTools(id, 3);

  // Scroll to top on mount
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  // Track tool view in GA4
  useEffect(() => {
    if (tool && tool.id) {
      trackEvent('tool_view', {
        tool_id: tool.id,
        tool_name: tool.name,
        category: tool.category
      });
    }
  }, [tool]);

  // Save tool to recently used in localStorage
  useEffect(() => {
    try {
      const recents = JSON.parse(localStorage.getItem('recently-used-tools') || '[]');
      const filtered = recents.filter(toolId => toolId !== id);
      filtered.unshift(id);
      localStorage.setItem('recently-used-tools', JSON.stringify(filtered.slice(0, 10)));
    } catch (e) {
      console.warn("Could not save to recents", e);
    }
  }, [id]);

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <SEO 
        title={name} 
        description={description} 
        keywords={keywords}
        canonicalUrl={route}
        faq={faq}
        tool={tool}
      />

      {/* 1. Breadcrumbs */}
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
        {cat && (
          <>
            <Link to={`/tools/${category}`} className="hover:text-blue-600 transition-colors">
              {cat.name}
            </Link>
            <ChevronRight className="w-3 h-3 text-gray-400" />
          </>
        )}
        <span className="text-gray-900 dark:text-white font-semibold truncate">{name}</span>
      </nav>

      {/* 2. Title & 3. Introduction */}
      <div className="border-b border-gray-200 dark:border-gray-800 pb-4 space-y-2">
        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white font-mono">
          {name}
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 max-w-4xl leading-relaxed">
          {intro || description}
        </p>
      </div>

      {/* Main Grid: Tool Interface + Sidebar Ad */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
        {/* Left Column: 4. Tool Interface + 5. Result Area */}
        <div className="lg:col-span-3 space-y-6">
          <div className="bg-white dark:bg-gray-900 border border-gray-250 dark:border-gray-800 rounded-xl p-5 md:p-6 shadow-sm">
            {children}
          </div>

          {/* 6. Privacy Note */}
          <div className="bg-blue-50/50 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900/40 rounded-xl p-5 flex gap-4">
            <div className="p-2 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-lg h-fit">
              <Shield className="w-5 h-5" />
            </div>
            <div className="space-y-1.5">
              <h4 className="text-sm font-bold text-blue-900 dark:text-blue-400">Privacy & Security Note</h4>
              <p className="text-xs text-blue-850 dark:text-blue-300 leading-relaxed">
                {privacyNote || "This tool processes your input directly in your browser. Your data does not need to be uploaded to an AlbedO Forge server for the calculation/conversion."}
              </p>
            </div>
          </div>
        </div>

        {/* Right Column: Sidebar Ad Placeholders & Quick Links */}
        <div className="lg:col-span-1 space-y-6">
          <AdSlot type="sidebar" />
        </div>
      </div>

      {/* Educational Explanation Section */}
      {explanation && (
        <section className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-6 sm:p-8 space-y-4">
          <h2 className="text-base md:text-lg font-bold text-gray-900 dark:text-white font-mono flex items-center gap-2">
            <span className="w-1.5 h-6 bg-blue-500 rounded-full"></span>
            {explanation.title}
          </h2>
          <p className="text-xs text-gray-550 dark:text-gray-400 leading-relaxed whitespace-pre-line">
            {explanation.content}
          </p>
        </section>
      )}

      {/* Explanatory Content Sections */}
      <div className="border-t border-gray-200 dark:border-gray-800 pt-8 grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* 7. How the Tool Works */}
        {howItWorks && (
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-6 space-y-3">
            <h3 className="font-bold text-base text-gray-900 dark:text-white flex items-center gap-2 font-mono">
              <BookOpen className="w-4 h-4 text-blue-500" />
              How It Works
            </h3>
            <p className="text-xs text-gray-550 dark:text-gray-400 leading-relaxed whitespace-pre-line">
              {howItWorks}
            </p>
          </div>
        )}

        {/* 8. How to Use It */}
        {howToUse && howToUse.length > 0 && (
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-6 space-y-3">
            <h3 className="font-bold text-base text-gray-900 dark:text-white flex items-center gap-2 font-mono">
              <ListOrdered className="w-4 h-4 text-emerald-500" />
              How to Use It
            </h3>
            <ol className="space-y-2.5 list-decimal list-inside text-xs text-gray-550 dark:text-gray-400">
              {howToUse.map((step, idx) => (
                <li key={idx} className="leading-relaxed">
                  <span className="font-semibold text-gray-700 dark:text-gray-300">{step.title}: </span>
                  {step.desc}
                </li>
              ))}
            </ol>
          </div>
        )}

        {/* 9. Examples */}
        {examples && examples.length > 0 && (
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-6 space-y-3">
            <h3 className="font-bold text-base text-gray-900 dark:text-white flex items-center gap-2 font-mono">
              <LayoutGrid className="w-4 h-4 text-purple-500" />
              Examples & Use Cases
            </h3>
            <div className="space-y-3 text-xs">
              {examples.map((item, idx) => (
                <div key={idx} className="space-y-1">
                  <h4 className="font-semibold text-gray-800 dark:text-gray-205">{item.name}</h4>
                  <p className="text-gray-500 dark:text-gray-400 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 10. Common Mistakes */}
        {commonMistakes && commonMistakes.length > 0 && (
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-6 space-y-3">
            <h3 className="font-bold text-base text-gray-900 dark:text-white flex items-center gap-2 font-mono">
              <AlertTriangle className="w-4 h-4 text-rose-500" />
              Common Mistakes
            </h3>
            <ul className="space-y-2 list-disc list-inside text-xs text-gray-500 dark:text-gray-400">
              {commonMistakes.map((mistake, idx) => (
                <li key={idx} className="leading-relaxed">
                  <span className="font-semibold text-gray-700 dark:text-gray-300">{mistake.title}: </span>
                  {mistake.desc}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* 11. FAQ Section */}
      {faq && faq.length > 0 && (
        <section className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-6 sm:p-8 space-y-6">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white font-mono flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-blue-500" />
            Frequently Asked Questions
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {faq.map((item, idx) => (
              <div key={idx} className="space-y-1.5">
                <h4 className="font-bold text-sm text-gray-900 dark:text-white">{item.q}</h4>
                <p className="text-xs text-gray-550 dark:text-gray-400 leading-relaxed">{item.a}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* In-content banner before related tools */}
      <AdSlot type="content" />

      {/* 12. Related Tools */}
      {related.length > 0 && (
        <section className="space-y-4 pt-4">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2 font-mono">
            <span className="w-1.5 h-6 bg-blue-500 rounded-full"></span>
            Related Tools
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {related.map((item) => {
              const LucideIcon = IconMap[item.icon] || IconMap.HelpCircle;
              return (
                <Link
                  key={item.id}
                  to={item.route}
                  className="p-4 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl hover:border-blue-500 dark:hover:border-blue-550 transition-all flex items-center gap-4 group"
                >
                  <div className="p-2 rounded bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 group-hover:bg-blue-500 group-hover:text-white transition-colors">
                    <LucideIcon className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-bold text-xs text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                      {item.name}
                    </h3>
                    <p className="text-[10px] text-gray-450 dark:text-gray-500 line-clamp-1 mt-0.5">
                      {item.description}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
