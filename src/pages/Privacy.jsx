import React from 'react';
import { Shield } from 'lucide-react';
import { SITE_NAME, SUPPORT_EMAIL } from '../config/site';
import SEO from '../components/SEO';

export default function Privacy() {
  return (
    <div className="max-w-3xl mx-auto space-y-8 py-6">
      <SEO 
        title="Privacy Policy" 
        description="Read the Privacy Policy of AlbedO Forge to understand how local browser processing and local storage keep your tool inputs 100% secure."
        keywords={['privacy policy', 'data collection', 'local processing', 'cookies policy']}
      />

      <div className="border-b border-gray-200 dark:border-gray-800 pb-4">
        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white font-mono flex items-center gap-2">
          <Shield className="w-6 h-6 text-blue-500" /> Privacy Policy
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Last updated: August 17, 2026. Specially written for {SITE_NAME}.
        </p>
      </div>

      <div className="space-y-6 text-sm text-gray-650 dark:text-gray-400 leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-base font-bold text-gray-950 dark:text-white font-mono">1. Our Core Principle: Privacy by Default</h2>
          <p>
            AlbedO Forge is built as a serverless utility toolbox. Unlike traditional websites that upload your inputs, documents, or photos to backend servers for computation, AlbedO Forge processes your inputs entirely inside your local browser memory using pure client-side JavaScript.
          </p>
          <p>
            Your passwords, Wi-Fi credentials, JSON text structures, base64 strings, and uploaded images are never transmitted across the network, never logged, and never stored by our systems.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-gray-955 dark:text-white font-mono">2. Local Storage Technologies</h2>
          <p>
            We use native browser <code>localStorage</code> to store configuration values. This data remains on your physical device. We save:
          </p>
          <ul className="list-disc list-inside space-y-1 pl-4">
            <li>Your color theme preference (light vs dark mode).</li>
            <li>A list of recently opened tools (to populate your homepage "Recently Used" section).</li>
            <li>Favorited tool IDs (if marked for quick access).</li>
          </ul>
          <p>
            You can clear this configuration at any time by wiping your browser history or site data. Clearing local storage will not impact the functionality of the tools.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-gray-955 dark:text-white font-mono">3. Advertising & Cookies (AdSense Readiness)</h2>
          <p>
            AlbedO Forge is funded through non-intrusive banner advertisements. To support this model, we are preparing integration channels for Google AdSense.
          </p>
          <p>
            Google AdSense may set cookies on your browser to serve advertisements based on your visits to AlbedO Forge and other sites on the Internet. These cookies allow Google to display personalized ads. You can opt out of personalized advertising by visiting Google's Ad Settings.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-gray-955 dark:text-white font-mono">4. Hosting & Logs</h2>
          <p>
            This website is hosted on static file delivery servers (CDN). These CDN edges may capture standard server logs, including your IP address, browser user-agent, and file requests. These logs are used by the hosting provider exclusively for security audits and traffic analytics. They are not linked to your tool calculations.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-gray-955 dark:text-white font-mono">5. Contact and Queries</h2>
          <p>
            If you have questions about our local-processing engineering model, please write to us at: <a href={`mailto:${SUPPORT_EMAIL}`} className="underline font-mono text-blue-600 dark:text-blue-400">{SUPPORT_EMAIL}</a>.
          </p>
        </section>
      </div>
    </div>
  );
}
