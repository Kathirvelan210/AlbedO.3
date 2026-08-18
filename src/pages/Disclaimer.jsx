import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { SITE_NAME, SUPPORT_EMAIL } from '../config/site';
import SEO from '../components/SEO';

export default function Disclaimer() {
  return (
    <div className="max-w-3xl mx-auto space-y-8 py-6">
      <SEO 
        title="Disclaimer" 
        description="Review the legal disclaimers of AlbedO Forge. Understand code limitations, GPA calculator variances, and career roadmap predictions."
        keywords={['disclaimer', 'gpa disclaimer', 'career roadmap notice', 'as-is software warranty']}
      />

      <div className="border-b border-gray-200 dark:border-gray-800 pb-4">
        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-gray-909 dark:text-white font-mono flex items-center gap-2">
          <AlertTriangle className="w-6 h-6 text-rose-500" /> Disclaimer
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Last updated: August 17, 2026.
        </p>
      </div>

      <div className="space-y-6 text-sm text-gray-650 dark:text-gray-400 leading-relaxed">
        
        <div className="p-4 bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/30 rounded-xl text-rose-800 dark:text-rose-455 text-xs font-semibold leading-relaxed">
          The utilities, calculators, converters, and roadmap outlines on {SITE_NAME} are provided strictly for educational and informational purposes. They do not constitute certified professional, academic, legal, financial, or engineering advice.
        </div>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-gray-950 dark:text-white font-mono">1. GPA & CGPA Calculator Disclaimer</h2>
          <p>
            GPA, SGPA, and CGPA formulas, rounding limits, credit weight distributions, and grade point bindings differ significantly between universities, state boards, and country systems. 
          </p>
          <p>
            AlbedO Forge uses standard credit-weighted averages. We make no guarantee that outputs match your official university transcripts. Always verify scores with your academic registrar or program handbook.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-gray-955 dark:text-white font-mono">2. Attendance Skipper Calculator Disclaimer</h2>
          <p>
            Our attendance calculators project skipper safety margins and class shortages using basic linear ratios. Your university may use different logic (e.g. factoring in medical lists, subtracting exam gaps, or penalizing lab bunks separately). 
          </p>
          <p>
            Always consult your class coordinator before choosing to miss sessions based on online calculations. We are not responsible for attendance shortfalls, exam disqualifications, or course repeating.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-gray-955 dark:text-white font-mono">3. Career Roadmap & Projects Disclaimer</h2>
          <p>
            Roadmap steps, duration scopes, stack recommendations, and project ideas serve as open study guidelines. Technology trends evolve quickly, and hiring criteria are subjective. 
          </p>
          <p>
            Following roadmaps or developing suggested projects does not guarantee job placement, internship offers, interview callbacks, or specific salary tiers. 
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-gray-955 dark:text-white font-mono">4. Security & Tokens Disclaimer</h2>
          <p>
            For tools that handle sensitive items (like hashes, password parameters, and JSON payloads), all processing is client-side. However, pasting secure tokens (like JWTs or server passwords) into web inputs is generally discouraged unless you fully understand the environment. We are not responsible for accidental data disclosures from compromised local client machines.
          </p>
        </section>

        <p>
          For questions regarding calculator formulas, please contact us at: <a href={`mailto:${SUPPORT_EMAIL}`} className="underline font-mono text-blue-600 dark:text-blue-400">{SUPPORT_EMAIL}</a>.
        </p>
      </div>
    </div>
  );
}
