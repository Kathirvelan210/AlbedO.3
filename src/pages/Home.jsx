import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, ArrowRight, Shield, Zap, RefreshCw, Cpu, HelpCircle, Check, Star } from 'lucide-react';
import { TOOLS, CATEGORIES } from '../data/registry';
import ToolCard from '../components/ToolCard';
import SEO from '../components/SEO';
import { SITE_NAME, SITE_TAGLINE } from '../config/site';
import logo from '../assets/logo.jpg';

export default function Home() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [recentTools, setRecentTools] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const searchInputRef = useRef(null);
  const dropdownRef = useRef(null);

  // Load recently used and favorited tools from localStorage
  useEffect(() => {
    try {
      const recents = JSON.parse(localStorage.getItem('recently-used-tools') || '[]');
      // Resolve IDs to actual tool objects
      const resolvedRecents = recents
        .map(id => TOOLS.find(t => t.id === id))
        .filter(Boolean)
        .slice(0, 5);
      setRecentTools(resolvedRecents);

      const favs = JSON.parse(localStorage.getItem('favorite-tools') || '[]');
      const resolvedFavs = favs
        .map(id => TOOLS.find(t => t.id === id))
        .filter(Boolean);
      setFavorites(resolvedFavs);
    } catch (e) {
      console.warn("Could not load local storage data", e);
    }
  }, []);

  // Handle live search
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      setSelectedIndex(-1);
      return;
    }

    const query = searchQuery.toLowerCase().trim();
    const filtered = TOOLS.filter(tool => {
      return (
        tool.name.toLowerCase().includes(query) ||
        tool.description.toLowerCase().includes(query) ||
        tool.keywords.some(kw => kw.toLowerCase().includes(query)) ||
        tool.category.toLowerCase().includes(query)
      );
    });

    setSearchResults(filtered);
    setSelectedIndex(prev => (filtered.length > 0 ? 0 : -1));
  }, [searchQuery]);

  // Handle outside click to dismiss dropdown
  useEffect(() => {
    function handleClickOutside(event) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target) &&
        !searchInputRef.current.contains(event.target)
      ) {
        setSearchResults([]);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Keyboard navigation
  const handleKeyDown = (e) => {
    if (searchResults.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => (prev < searchResults.length - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => (prev > 0 ? prev - 1 : searchResults.length - 1));
    } else if (e.key === 'Enter') {
      if (selectedIndex >= 0 && selectedIndex < searchResults.length) {
        e.preventDefault();
        const selectedTool = searchResults[selectedIndex];
        // Add to recents
        saveToRecents(selectedTool.id);
        navigate(selectedTool.route);
      }
    } else if (e.key === 'Escape') {
      setSearchQuery('');
      setSearchResults([]);
      setSelectedIndex(-1);
      searchInputRef.current.blur();
    }
  };

  const saveToRecents = (toolId) => {
    try {
      const recents = JSON.parse(localStorage.getItem('recently-used-tools') || '[]');
      const filtered = recents.filter(id => id !== toolId);
      filtered.unshift(toolId);
      localStorage.setItem('recently-used-tools', JSON.stringify(filtered.slice(0, 10)));
    } catch (e) {
      console.warn(e);
    }
  };

  // Section 51 Featured Tools Order
  const featuredToolIds = [
    'qr-code-generator',
    'json-formatter',
    'cgpa-calculator',
    'attendance-calculator',
    'password-generator',
    'image-resizer',
    'base64-converter',
    'uuid-generator',
    'percentage-calculator',
    'unit-converter',
    'word-counter'
  ];

  const featuredTools = featuredToolIds
    .map(id => TOOLS.find(t => t.id === id))
    .filter(Boolean);

  const faqs = [
    {
      q: "Are my tools calculations and inputs secure?",
      a: "Yes. AlbedO Forge operates entirely inside your web browser. No data, files, texts, password options, or uploaded images are sent to our servers. Processing occurs instantly on your computer, making it 100% private."
    },
    {
      q: "Do I need to sign up or create an account?",
      a: "No. All tools are immediately open, free, and functional. There is no paywall, no premium trial, and no authentication layer required."
    },
    {
      q: "Can I use these tools offline?",
      a: "Once loaded, most tool computations (like formatters, encoders, calculators, and generators) will continue to work perfectly even if your connection is lost because all logic is local JS."
    },
    {
      q: "How does the site support itself if it's free?",
      a: "We plan to integrate minor, non-intrusive banner advertisements in designated areas. We do not sell data, load annoying pop-ups, or use dark patterns that interfere with your workflows."
    }
  ];

  return (
    <div className="space-y-12">
      <SEO 
        title="Free Online Toolbox" 
        description="Fast, offline-ready, privacy-friendly browser-based tools for developers, students, creators, and daily digital tasks. Zero friction."
        keywords={['toolbox', 'online tools', 'developer tools', 'gpa calculator', 'qr code generator', 'json formatter', 'base64 decoder', 'password generator']}
      />

      {/* Hero Section */}
      <section className="text-center max-w-3xl mx-auto pt-6 pb-2 space-y-4 flex flex-col items-center">
        <img src={logo} alt="AlbedO Forge Logo" className="w-20 h-20 rounded-full shadow-md object-cover border-2 border-blue-550/20 dark:border-blue-400/20 mb-1" />
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-gray-900 dark:text-white font-mono">
          AlbedO<span className="text-blue-500 font-sans font-medium"> Forge</span>
        </h1>
        <p className="text-lg md:text-xl text-gray-650 dark:text-gray-400 font-medium">
          {SITE_TAGLINE}
        </p>
        <p className="text-sm text-gray-500 dark:text-gray-400 max-w-xl mx-auto">
          Fast, privacy-friendly browser tools for developers, students, and creators. All operations run locally inside your browser—your data never leaves your device.
        </p>

        {/* Search Bar */}
        <div className="relative max-w-lg mx-auto pt-4">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              ref={searchInputRef}
              type="text"
              placeholder="Search tools... (e.g., json, attendance, qr)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              className="w-full pl-11 pr-4 py-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl text-gray-900 dark:text-gray-150 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all shadow-sm font-sans"
            />
          </div>

          {/* Autocomplete Dropdown */}
          {searchResults.length > 0 && (
            <div
              ref={dropdownRef}
              className="absolute left-0 right-0 mt-2 bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-xl shadow-lg max-h-72 overflow-y-auto z-50 text-left"
            >
              {searchResults.map((tool, index) => (
                <Link
                  key={tool.id}
                  to={tool.route}
                  onClick={() => saveToRecents(tool.id)}
                  className={`flex items-center justify-between px-4 py-3 border-b border-gray-100 dark:border-gray-900/60 last:border-0 transition-colors ${
                    index === selectedIndex
                      ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 font-medium'
                      : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-900/40'
                  }`}
                >
                  <div>
                    <span className="block text-sm font-semibold">{tool.name}</span>
                    <span className="block text-xs text-gray-400 dark:text-gray-550 line-clamp-1">
                      {tool.description}
                    </span>
                  </div>
                  <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-gray-100 dark:bg-gray-900 text-gray-400 dark:text-gray-500">
                    {tool.category}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Recently Used Tools (Dynamic Client-Side) */}
      {recentTools.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2 font-mono">
            <span className="w-1.5 h-6 bg-blue-500 rounded-full"></span>
            Recently Used
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
            {recentTools.map((tool) => (
              <Link
                key={tool.id}
                to={tool.route}
                className="flex items-center gap-3 p-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg hover:border-blue-500 transition-all text-sm group"
              >
                <div className="p-1.5 rounded bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400 group-hover:bg-blue-500 group-hover:text-white transition-colors">
                  <Cpu className="w-4 h-4" />
                </div>
                <span className="font-semibold text-gray-850 dark:text-gray-300 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors truncate">
                  {tool.name}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Featured Tools Grid */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2 font-mono">
          <span className="w-1.5 h-6 bg-blue-500 rounded-full"></span>
          Featured Tools
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredTools.map((tool) => (
            <ToolCard key={tool.id} tool={tool} />
          ))}
        </div>
      </section>

      {/* Tool Categories Index */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2 font-mono">
          <span className="w-1.5 h-6 bg-blue-500 rounded-full"></span>
          Explore Categories
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          {Object.values(CATEGORIES).map((cat) => (
            <Link
              key={cat.id}
              to={`/tools/${cat.id}`}
              className="p-5 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl hover:border-blue-500 dark:hover:border-blue-550 transition-all group flex flex-col justify-between"
            >
              <div className="space-y-2">
                <h3 className="font-bold text-base text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                  {cat.name}
                </h3>
                <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-3">
                  {cat.description}
                </p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400 group-hover:translate-x-1 transition-transform">
                Browse Category <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Why AlbedO Forge & Privacy Philosophy */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6">
        <div className="p-6 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl space-y-3">
          <div className="w-10 h-10 rounded-lg bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 flex items-center justify-center">
            <Shield className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-lg text-gray-900 dark:text-white">Privacy is Default</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
            All text formatters, base64 operations, password calculators, and file viewers process your inputs entirely within your browser memory. We never transmit, log, or look at your inputs.
          </p>
        </div>

        <div className="p-6 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl space-y-3">
          <div className="w-10 h-10 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <Zap className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-lg text-gray-900 dark:text-white">Zero Friction UI</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
            No registration emails, no subscriptions, and no CAPTCHAs. Open the link and immediately copy your outputs. Speed is our primary visual metric.
          </p>
        </div>

        <div className="p-6 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl space-y-3">
          <div className="w-10 h-10 rounded-lg bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400 flex items-center justify-center">
            <Cpu className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-lg text-gray-900 dark:text-white">Lightweight Code</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
            Built without bloated visual frameworks or client-side databases. The pages load instantly, code is split by route, and performance is optimized for low-bandwidth mobile devices.
          </p>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-8 space-y-6">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white font-mono flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-blue-500" />
          Frequently Asked Questions
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {faqs.map((faq, idx) => (
            <div key={idx} className="space-y-2">
              <h4 className="font-bold text-sm text-gray-900 dark:text-white">
                {faq.q}
              </h4>
              <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                {faq.a}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
