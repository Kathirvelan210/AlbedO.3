import React, { useState } from 'react';
import { CaseSensitive, Clipboard, Trash2, Sparkles } from 'lucide-react';
import ToolPageLayout from '../../components/ToolPageLayout';
import { TOOLS } from '../../data/registry';

export default function CaseConverter() {
  const tool = TOOLS.find(t => t.id === 'case-converter');

  const [text, setText] = useState('');
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleClear = () => {
    setText('');
  };

  // 1. UPPERCASE
  const toUppercase = () => {
    setText(prev => prev.toUpperCase());
  };

  // 2. lowercase
  const toLowercase = () => {
    setText(prev => prev.toLowerCase());
  };

  // 3. Title Case
  const toTitleCase = () => {
    const titleVal = text
      .toLowerCase()
      .split(' ')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
    setText(titleVal);
  };

  // 4. Sentence Case
  const toSentenceCase = () => {
    const sentenceVal = text
      .toLowerCase()
      .replace(/(^\s*|[.!?]\s+)([a-z])/g, (m, separator, char) => separator + char.toUpperCase());
    setText(sentenceVal);
  };

  // 5. camelCase
  const toCamelCase = () => {
    const camelVal = text
      .toLowerCase()
      .replace(/[^a-zA-Z0-9]+(.)/g, (m, chr) => chr.toUpperCase())
      .replace(/[^a-zA-Z0-9]/g, '');
    setText(camelVal.charAt(0).toLowerCase() + camelVal.slice(1));
  };

  // 6. snake_case
  const toSnakeCase = () => {
    const snakeVal = text
      .toLowerCase()
      .trim()
      .replace(/[^a-zA-Z0-9]+/g, '_');
    setText(snakeVal);
  };

  // 7. PascalCase
  const toPascalCase = () => {
    const pascalVal = text
      .toLowerCase()
      .replace(/[^a-zA-Z0-9]+(.)/g, (m, chr) => chr.toUpperCase())
      .replace(/[^a-zA-Z0-9]/g, '');
    setText(pascalVal.charAt(0).toUpperCase() + pascalVal.slice(1));
  };

  // 8. slugify
  const toSlugify = () => {
    const slugVal = text
      .toLowerCase()
      .trim()
      .replace(/[^a-zA-Z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    setText(slugVal);
  };

  const loadSample = () => {
    setText('free tools. ZERO friction. albedo.3 toolbox is awesome!');
  };

  return (
    <ToolPageLayout
      tool={tool}
      privacyNote="String conversions are processed locally inside temporary states in your browser. Nothing is sent to external APIs."
      howItWorks="We parse the input string and run regular expressions (regex) or string mappings to split, transform, and join sub-strings into selected target standards (like camelCase or slugify)."
      howToUse={[
        { title: "Input text", desc: "Paste or write your text inside the editor workspace." },
        { title: "Select standard", desc: "Click one of the case transformation action buttons (e.g. Title Case or slugify) to convert in-place." },
        { title: "Copy output", desc: "Use the Copy button to export the converted text to your clipboard." }
      ]}
      examples={[
        { name: "Writing Article Headers", desc: "Paste a draft headline, click 'Title Case' to apply standard grammatical caps to all words." },
        { name: "Database Key formatting", desc: "Convert description lines to 'snake_case' or 'slugify' for database row naming compatibility." }
      ]}
      commonMistakes={[
        { title: "Code Case conversion issues", desc: "Converting code containing brackets or punctuation to camelCase. Non-alphanumeric symbols are stripped." }
      ]}
      faq={[
        { q: "Does slugify handle accent characters?", a: "The V1 tool strips non-ASCII values. For complex accents (like é, á), convert them to basic characters first." }
      ]}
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
