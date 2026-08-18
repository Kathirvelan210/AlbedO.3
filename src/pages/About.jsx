import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ShieldCheck, Zap, Globe } from 'lucide-react';
import SEO from '../components/SEO';

export default function About() {
  return (
    <div className="max-w-3xl mx-auto space-y-8 py-6">
      <SEO 
        title="About Us" 
        description="Learn about the philosophy behind AlbedO Forge—an independent toolbox built for developers, students, and everyday tasks with local browser execution."
        keywords={['about albedoforge', 'privacy philosophy', 'why albedoforge', 'online toolbox']}
      />

      <div className="border-b border-gray-200 dark:border-gray-800 pb-4">
        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white font-mono">
          About AlbedO Forge
        </h1>
        <p className="text-sm text-gray-505 dark:text-gray-400 mt-1">
          The backstory of an independent, privacy-focused web utility sandbox.
        </p>
      </div>

      <div className="space-y-6 text-sm text-gray-650 dark:text-gray-400 leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-base font-bold text-gray-950 dark:text-white font-mono flex items-center gap-1.5">
            What is AlbedO Forge?
          </h2>
          <p>
            AlbedO Forge is a free browser-based toolbox designed to solve simple, daily programming, academic, and media conversions without the hassle of sign-ups, subscriptions, or intrusive redirects.
          </p>
          <p>
            We operate under a simple directive: <strong className="text-gray-900 dark:text-white">Utility First. Design Second. Advertising Third.</strong> We believe online tools should load instantly and perform their jobs securely without getting in the way of your workflows.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-gray-950 dark:text-white font-mono flex items-center gap-1.5">
            Why We Built It
          </h2>
          <p>
            Most daily utility websites are cluttered. Pasting a JSON payload or calculating your college attendance ratio shouldn't require consenting to 50 tracking cookies, dodging full-page popups, or creating an account just to click a download button.
          </p>
          <p>
            We built AlbedO Forge to serve as a fast, clean sanctuary—an independent space that feels like a real engineering utility, not a template designed to harvest emails or farm clicks.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-gray-955 dark:text-white font-mono flex items-center gap-1.5">
            The Privacy-First Blueprint
          </h2>
          <p>
            Standard websites send your values, text selections, and photos to cloud API servers for parsing. AlbedO Forge does the opposite. By packaging parsing libraries (like QR generators or text counters) into client-side JavaScript, everything runs locally inside your browser memory.
          </p>
          <p>
            Your inputs, Wi-Fi credentials, passwords, and photos never leave your device. If you inspect the networking tab in your developer options, you will see zero outbound telemetry headers. That is security by design.
          </p>
        </section>

        <section className="space-y-3 bg-gray-50 dark:bg-gray-950 p-5 rounded-xl border border-gray-200 dark:border-gray-850">
          <h3 className="font-bold text-xs text-gray-900 dark:text-white font-mono uppercase tracking-wider">
            V1 Development Roadmap
          </h3>
          <ul className="space-y-2 text-xs">
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 shrink-0"></span>
              <span><strong>Phase 1 (Current):</strong> Launch 17+ core offline-capable utilities spanning development, text formatting, color maps, and student parameters.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 shrink-0"></span>
              <span><strong>Phase 2 (Upcoming):</strong> Introduce client-side bulk operations, vector image converters, and developer API configuration layouts.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 shrink-0"></span>
              <span><strong>Phase 3 (Long-term):</strong> Optional browser extension mapping quick-casing transforms directly to desktop text fields.</span>
            </li>
          </ul>
        </section>

        <div className="pt-4 flex gap-4">
          <Link to="/tools" className="btn-primary text-xs py-2 px-4">Browse All Tools</Link>
          <Link to="/contact" className="btn-secondary text-xs py-2 px-4">Contact Support</Link>
        </div>
      </div>
    </div>
  );
}
