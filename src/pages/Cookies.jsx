import React from 'react';
import { SITE_NAME, SUPPORT_EMAIL } from '../config/site';
import SEO from '../components/SEO';

export default function Cookies() {
  return (
    <div className="max-w-3xl mx-auto space-y-8 py-6">
      <SEO 
        title="Cookie Statement" 
        description="Learn about cookie storage on AlbedO Forge. Read about third-party cookies, local storage preferences, and browser opt-out guidelines."
        keywords={['cookie policy', 'tracking cookies', 'adsense cookies', 'local storage rules']}
      />

      <div className="border-b border-gray-200 dark:border-gray-800 pb-4">
        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-gray-905 dark:text-white font-mono">
          Cookie Statement
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Last updated: August 17, 2026.
        </p>
      </div>

      <div className="space-y-6 text-sm text-gray-650 dark:text-gray-400 leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-base font-bold text-gray-950 dark:text-white font-mono">1. What are cookies?</h2>
          <p>
            Cookies are small text files placed on your device by websites to store settings, analyze traffic, or deliver advertising. They help websites remember your actions and preferences over time.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-gray-955 dark:text-white font-mono">2. First-Party Cookie Usage</h2>
          <p>
            <strong className="text-gray-900 dark:text-white">{SITE_NAME} does not set any first-party cookies.</strong>
          </p>
          <p>
            Instead, we use standard browser <code>localStorage</code> to remember your theme preference (light vs dark mode) and your recently opened tools. Local storage values remain on your device and are never sent to our servers.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-gray-955 dark:text-white font-mono">3. Third-Party Advertising Cookies</h2>
          <p>
            To fund the operations of this free service, we plan to integrate Google AdSense to serve advertisements.
          </p>
          <p>
            Google, as a third-party vendor, uses cookies to serve ads on our site. Google's use of advertising cookies enables it and its partners to serve ads based on your visit to AlbedO Forge and/or other sites on the Internet.
          </p>
          <p>
            Users may opt out of personalized advertising by visiting Google's Ad Settings or by using browser extensions that control trackers.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-gray-955 dark:text-white font-mono">4. Controlling Cookies</h2>
          <p>
            You can block, clear, or restrict cookies through your browser settings. Check your browser's Help menu for details. Note that disabling cookies may affect the delivery of relevant advertisements.
          </p>
        </section>

        <p>
          If you have questions about our cookie policy, please contact us at: <a href={`mailto:${SUPPORT_EMAIL}`} className="underline font-mono text-blue-600 dark:text-blue-400">{SUPPORT_EMAIL}</a>.
        </p>
      </div>
    </div>
  );
}
