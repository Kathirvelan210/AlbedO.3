import React, { useState } from 'react';
import { CaseSensitive, Clipboard, Trash2, Sparkles } from 'lucide-react';
import ToolPageLayout from '../../components/ToolPageLayout';
import { TOOLS } from '../../data/registry';
import { trackEvent } from '../../utils/analytics';

export default function CaseConverter() {
  const tool = TOOLS.find(t => t.id === 'case-converter');

  const [text, setText] = useState('');
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (!text) return;
    trackEvent('copy', { tool_id: 'case-converter', action: 'copy' });
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleClear = () => {
    setText('');
  };

  // 1. UPPERCASE
  const toUppercase = () => {
    trackEvent('tool_complete', { tool_id: 'case-converter', action: 'uppercase' });
    setText(prev => prev.toUpperCase());
  };

  // 2. lowercase
  const toLowercase = () => {
    trackEvent('tool_complete', { tool_id: 'case-converter', action: 'lowercase' });
    setText(prev => prev.toLowerCase());
  };

  // 3. Title Case
  const toTitleCase = () => {
    trackEvent('tool_complete', { tool_id: 'case-converter', action: 'titlecase' });
    const titleVal = text
      .toLowerCase()
      .split(' ')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
    setText(titleVal);
  };

  // 4. Sentence Case
  const toSentenceCase = () => {
    trackEvent('tool_complete', { tool_id: 'case-converter', action: 'sentencecase' });
    const sentenceVal = text
      .toLowerCase()
      .replace(/(^\s*|[.!?]\s+)([a-z])/g, (m, separator, char) => separator + char.toUpperCase());
    setText(sentenceVal);
  };

  // 5. camelCase
  const toCamelCase = () => {
    trackEvent('tool_complete', { tool_id: 'case-converter', action: 'camelcase' });
    const camelVal = text
      .toLowerCase()
      .replace(/[^a-zA-Z0-9]+(.)/g, (m, chr) => chr.toUpperCase())
      .replace(/[^a-zA-Z0-9]/g, '');
    setText(camelVal.charAt(0).toLowerCase() + camelVal.slice(1));
  };

  // 6. snake_case
  const toSnakeCase = () => {
    trackEvent('tool_complete', { tool_id: 'case-converter', action: 'snakecase' });
    const snakeVal = text
      .toLowerCase()
      .trim()
      .replace(/[^a-zA-Z0-9]+/g, '_');
    setText(snakeVal);
  };

  // 7. PascalCase
  const toPascalCase = () => {
    trackEvent('tool_complete', { tool_id: 'case-converter', action: 'pascalcase' });
    const pascalVal = text
      .toLowerCase()
      .replace(/[^a-zA-Z0-9]+(.)/g, (m, chr) => chr.toUpperCase())
      .replace(/[^a-zA-Z0-9]/g, '');
    setText(pascalVal.charAt(0).toUpperCase() + pascalVal.slice(1));
  };

  // 8. slugify
  const toSlugify = () => {
    trackEvent('tool_complete', { tool_id: 'case-converter', action: 'slugify' });
    const slugVal = text
      .toLowerCase()
      .trim()
      .replace(/[^a-zA-Z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    setText(slugVal);
  };

  const loadSample = () => {
    setText('free tools. ZERO friction. albedo forge toolbox is awesome!');
  };

  return (
    <ToolPageLayout
      tool={tool}
      intro="The AlbedO Forge Case Converter is a handy browser-based utility designed to instantly transform text between different letter cases. Whether you need to fix accidentally locked caps, format title headings for articles, normalize strings for code (like camelCase or snake_case), or create clean URL slugs (slugify), this converter handles it in real-time. Simply type or paste your text, click your desired format button, and copy the formatted output. It saves time and removes the tedious task of manually retyping paragraphs or editing capitalization structures one word at a time."
      explanation={{
        title: "What are the Different Letter Cases?",
        content: "Letter cases serve different functions across design, grammar, and computer programming. UPPERCASE (all letters capitalized) is used for emphasis or code constants. Lowercase (all small letters) is standard for body text. Title Case capitalizes the first letter of every major word, which is standard for headlines. Sentence Case capitalizes only the first letter of the first word in a sentence, mirroring standard prose. In software development, camelCase capitalizes every word except the first without spaces (used for variable names), snake_case separates words with underscores (used in Python and database columns), and slugify formats strings into lowercase words separated by hyphens, which is the web standard for clean URLs."
      }}
      privacyNote="This tool processes your input directly in your browser. Your data does not need to be uploaded to an AlbedO Forge server for the calculation/conversion. All text processing and regex mapping occur locally in your browser memory."
      howItWorks="The converter parses your input string and applies specific character mappings. UPPERCASE and lowercase use native JavaScript string methods. Title and Sentence cases segment words/sentences and capitalize their first characters. Coding cases (camel, snake, slug) use regular expressions to strip punctuation, replace spaces with standard delimiters, and adjust word boundaries."
      howToUse={[
        { title: "Input Your Text", desc: "Type your text directly into the text area workspace or paste an existing block of content." },
        { title: "Choose Case Target", desc: "Click the conversion button corresponding to your target format (e.g. UPPERCASE, camelCase, slugify)." },
        { title: "Inspect Result", desc: "The converted text instantly replaces your input in the editor area." },
        { title: "Copy Converted Text", desc: "Click the Copy button to save the new string format directly to your clipboard." }
      ]}
      examples={[
        { name: "Fixing Accidental Caps Lock", desc: "Paste a paragraph typed with Caps Lock accidentally enabled and convert it to lowercase or Sentence Case in one click." },
        { name: "Drafting Blog Headings", desc: "Convert rough titles like 'guide to css grid' to Title Case: 'Guide to CSS Grid'." },
        { name: "Formatting Code Variables", desc: "Convert multi-word parameters to camelCase (e.g., 'user session token' to 'userSessionToken') for clean JavaScript variables." },
        { name: "Creating Clean Web URL Slugs", desc: "Turn headings into clean, SEO-friendly URLs using slugify (e.g. '10 Free Tools for SEO' to '10-free-tools-for-seo')." }
      ]}
      commonMistakes={[
        { title: "Code Case conversion issues", desc: "Converting code containing brackets or punctuation to camelCase. Non-alphanumeric symbols are stripped." }
      ]}
      faq={[
        { q: "Does slugify handle accent characters?", a: "The V1 tool strips non-ASCII values. For complex accents (like é, á), convert them to basic characters first." },
        { q: "What is a URL slug?", a: "A URL slug is the user-friendly part of an address that identifies a specific page. Slugs are formatted in lowercase letters with hyphens separating words, removing any spaces or symbols." },
        { q: "Can I convert very large blocks of text?", a: "Yes, the local string processing handles texts up to several megabytes instantly without lag." },
        { q: "Is there an undo option if I select the wrong case?", a: "Currently, you can paste the text back or copy your original text before converting. Real-time history queues will be considered in future iterations." }
      ]}
      relatedTools={['word-counter', 'lorem-ipsum-generator']}
    >
      <div className="space-y-6">
        
        {/* Buttons Toolbar */}
        <div className="flex flex-wrap gap-2 border-b border-gray-100 dark:border-gray-800 pb-4">
          <button onClick={toUppercase} className="btn-secondary text-xs py-1.5 px-3" disabled={!text}>UPPERCASE</button>
          <button onClick={toLowercase} className="btn-secondary text-xs py-1.5 px-3" disabled={!text}>lowercase</button>
          <button onClick={toTitleCase} className="btn-secondary text-xs py-1.5 px-3" disabled={!text}>Title Case</button>
          <button onClick={toSentenceCase} className="btn-secondary text-xs py-1.5 px-3" disabled={!text}>Sentence Case</button>
          <button onClick={toCamelCase} className="btn-secondary text-xs py-1.5 px-3" disabled={!text}>camelCase</button>
          <button onClick={toSnakeCase} className="btn-secondary text-xs py-1.5 px-3" disabled={!text}>snake_case</button>
          <button onClick={toPascalCase} className="btn-secondary text-xs py-1.5 px-3" disabled={!text}>PascalCase</button>
          <button onClick={toSlugify} className="btn-secondary text-xs py-1.5 px-3" disabled={!text}>slugify</button>
        </div>

        {/* Text Actions */}
        <div className="flex justify-between items-center pt-2">
          <button
            onClick={loadSample}
            className="btn-secondary text-xs py-1.5 px-3 flex items-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-500" /> Load Sample
          </button>
          
          <div className="flex gap-2">
            <button
              onClick={handleCopy}
              className="btn-secondary text-xs py-1.5 px-3 flex items-center gap-1.5"
              disabled={!text}
            >
              <Clipboard className="w-3.5 h-3.5" />
              {copied ? 'Copied' : 'Copy'}
            </button>
            <button
              onClick={handleClear}
              className="btn-secondary text-xs py-1.5 px-3 flex items-center gap-1.5 text-rose-500 border-rose-200 hover:bg-rose-50 dark:border-rose-950/20 dark:hover:bg-rose-950/20"
              disabled={!text}
            >
              <Trash2 className="w-3.5 h-3.5" /> Clear
            </button>
          </div>
        </div>

        {/* Text Input area */}
        <div>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Type or paste your text to convert casing standards..."
            rows={14}
            className="input-field leading-relaxed font-mono text-xs"
          />
        </div>

      </div>
    </ToolPageLayout>
  );
}
