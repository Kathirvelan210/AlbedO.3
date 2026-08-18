import React from 'react';
import { SITE_NAME, SUPPORT_EMAIL } from '../config/site';
import SEO from '../components/SEO';

export default function Terms() {
  return (
    <div className="max-w-3xl mx-auto space-y-8 py-6">
      <SEO 
        title="Terms of Service" 
        description="Review the Terms of Service for AlbedO Forge. Learn about acceptable use, license guidelines, and code disclaimer boundaries."
        keywords={['terms of service', 'user terms', 'acceptable use', 'legal disclaimer']}
      />

      <div className="border-b border-gray-200 dark:border-gray-800 pb-4">
        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white font-mono">
          Terms of Service
        </h1>
        <p className="text-sm text-gray-550 dark:text-gray-400 mt-1">
          Last updated: August 17, 2026.
        </p>
      </div>

      <div className="space-y-6 text-sm text-gray-650 dark:text-gray-400 leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-base font-bold text-gray-950 dark:text-white font-mono">1. Acceptance of Terms</h2>
          <p>
            By accessing or using {SITE_NAME}, you agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use our utilities.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-gray-955 dark:text-white font-mono">2. License & Use</h2>
          <p>
            AlbedO Forge grants you a personal, non-transferable, non-exclusive license to use the browser tools for your personal, educational, or commercial activities. You may:
          </p>
          <ul className="list-disc list-inside space-y-1 pl-4">
            <li>Generate QR codes for print media or digital networks.</li>
            <li>Convert coding values and format JSON data payloads.</li>
            <li>Utilize attendance and academic calculators for educational planning.</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-gray-955 dark:text-white font-mono">3. Abuse & Prohibited Activities</h2>
          <p>
            You agree not to attempt to disrupt website networks, inject malicious script code into forms, or scrap tool assets systematically in a way that exhausts hosting resources.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-gray-955 dark:text-white font-mono">4. Disclaimer of Warranties</h2>
          <p>
            The tools on {SITE_NAME} are provided "as is" and "as available" without warranties of any kind, either express or implied. We do not warrant that calculations (e.g. GPA values, attendance ratios) are free from bugs, or that the website will remain online indefinitely.
          </p>
          <p>
            Users are solely responsible for verifying critical output values before making administrative or business decisions.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-gray-955 dark:text-white font-mono">5. Changes to terms</h2>
          <p>
            We reserve the right to modify these terms at any time. Your continued use of the site after updates constitutes acceptance of the new terms.
          </p>
        </section>

        <p>
          If you have legal or compliance questions, please contact us at: <a href={`mailto:${SUPPORT_EMAIL}`} className="underline font-mono text-blue-600 dark:text-blue-400">{SUPPORT_EMAIL}</a>.
        </p>
      </div>
    </div>
  );
}
