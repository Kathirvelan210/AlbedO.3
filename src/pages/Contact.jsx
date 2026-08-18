import React, { useState } from 'react';
import { Mail, Send, AlertCircle, CheckCircle } from 'lucide-react';
import { SUPPORT_EMAIL } from '../config/site';
import SEO from '../components/SEO';

export default function Contact() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [category, setCategory] = useState('feedback');
  const [message, setMessage] = useState('');
  
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMsg('');
    setIsSubmitted(false);

    if (!name.trim() || !email.trim() || !message.trim()) {
      setErrorMsg('Please fill in all required form fields.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }

    // Since we have no backend database in V1, we simulate submission and show a notice.
    setIsSubmitted(true);
    setName('');
    setEmail('');
    setMessage('');
  };

  return (
    <div className="max-w-xl mx-auto space-y-8 py-6">
      <SEO 
        title="Contact Us" 
        description="Get in touch with the engineering team at AlbedO Forge. Submit tool suggestions, report parsing bugs, or email support directly."
        keywords={['contact albedoforge', 'submit tools suggestions', 'support email', 'bug report']}
      />

      <div className="border-b border-gray-200 dark:border-gray-800 pb-4">
        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white font-mono">
          Contact Us
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Have feedback, bugs, or feature suggestions? Send us a message.
        </p>
      </div>

      {/* Submission Status */}
      {isSubmitted && (
        <div className="p-4 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/30 rounded-xl space-y-2">
          <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-450 text-sm font-bold">
            <CheckCircle className="w-5 h-5 text-emerald-500" />
            <span>Message Demo Sent!</span>
          </div>
          <p className="text-xs text-emerald-700 dark:text-emerald-400 leading-relaxed">
            Because AlbedO Forge V1 operates entirely serverless, this form serves as a front-end simulation. To reach our team directly, please send your email to: <a href={`mailto:${SUPPORT_EMAIL}`} className="underline font-mono font-bold text-emerald-800 dark:text-emerald-350">{SUPPORT_EMAIL}</a>.
          </p>
        </div>
      )}

      {errorMsg && (
        <div className="p-3.5 bg-rose-50 border border-rose-100 rounded-lg text-rose-600 text-xs font-semibold flex items-center gap-2 dark:bg-rose-950/20 dark:border-rose-900/30">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Contact Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="label-text">Your Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Jane Doe"
            className="input-field"
          />
        </div>

        <div>
          <label className="label-text">Email Address</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="jane@example.com"
            className="input-field"
          />
        </div>

        <div>
          <label className="label-text">Message Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="input-field py-2 text-sm"
          >
            <option value="feedback">Tool Suggestion / Feedback</option>
            <option value="bug">Report a Bug</option>
            <option value="advertise">Advertising / Media</option>
            <option value="other">Other Inquiry</option>
          </select>
        </div>

        <div>
          <label className="label-text">Message / Details</label>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Write your comments here..."
            rows={5}
            className="input-field text-sm"
          />
        </div>

        <button
          type="submit"
          className="btn-primary w-full py-2.5 flex items-center justify-center gap-2"
        >
          <Send className="w-4 h-4" /> Send Message Simulation
        </button>
      </form>

      {/* Direct support email card */}
      <div className="p-5 border border-gray-250 dark:border-gray-800 bg-white dark:bg-gray-900 rounded-xl flex items-center gap-4">
        <div className="p-3 bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 rounded-lg">
          <Mail className="w-5 h-5" />
        </div>
        <div>
          <span className="text-[10px] uppercase font-bold text-gray-400 dark:text-gray-500 block">Direct Inquiries</span>
          <a
            href={`mailto:${SUPPORT_EMAIL}`}
            className="text-sm font-mono font-bold text-gray-900 dark:text-white hover:text-blue-600 transition-colors"
          >
            {SUPPORT_EMAIL}
          </a>
        </div>
      </div>

    </div>
  );
}
