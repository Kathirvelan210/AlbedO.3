import React, { useState } from 'react';
import { Text, Clipboard, Trash2, BookOpen, Clock, Sparkles } from 'lucide-react';
import ToolPageLayout from '../../components/ToolPageLayout';
import { TOOLS } from '../../data/registry';

export default function WordCounter() {
  const tool = TOOLS.find(t => t.id === 'word-counter');
  
  const [text, setText] = useState('');
  const [copied, setCopied] = useState(false);

  // Math Statistics
  const getStats = () => {
    const rawText = text || '';
    
    // Character count (with spaces)
    const charCount = rawText.length;
    
    // Character count (without spaces)
    const charNoSpaces = rawText.replace(/\s/g, '').length;
    
    // Line count
    const lineCount = rawText ? rawText.split(/\r\n|\r|\n/).length : 0;
    
    // Word count
    const words = rawText.trim().split(/\s+/).filter(w => w.length > 0);
    const wordCount = words.length;

    // Sentence count (split on . ! ?)
    const sentences = rawText.split(/[.!?]+/).filter(s => s.trim().length > 0);
    const sentenceCount = sentences.length;

    // Paragraph count (split on double linebreaks)
    const paragraphs = rawText.split(/\n\s*\n/).filter(p => p.trim().length > 0);
    const paragraphCount = paragraphs.length;

    // Reading time (average 200 words per minute)
    const readTimeMin = Math.ceil(wordCount / 200);

    return {
      charCount,
      charNoSpaces,
      lineCount,
      wordCount,
      sentenceCount,
      paragraphCount,
      readTimeMin
    };
  };

  const stats = getStats();

  const handleCopy = () => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleClear = () => {
    setText('');
  };

  const loadSampleText = () => {
    setText('AlbedO.3 is a privacy-first web utility toolkit. Every computation, conversion, and calculation occurs directly inside your computer browser memory, safeguarding your documents, keys, and passwords from the web. We believe in fast interfaces with zero authentication pop-ups.');
  };

  return (
    <ToolPageLayout
      tool={tool}
      privacyNote="Your pasted content is calculated locally in client-side variables. No copy is written to local storage, cookies, or transmitted."
      howItWorks="We load JavaScript Regex patterns to parse string sequences. Splitting sequences on whitespace matches individual word sets, while linebreaks, double returns, and punctuation marks match lines, paragraphs, and sentence segments."
      howToUse={[
        { title: "Input Text", desc: "Paste your document or code content into the text area block, or load the demo." },
        { title: "Read Metrics", desc: "View total words, character boundaries, sentences, lines, and reading durations in the top panel." },
        { title: "Copy or Reset", desc: "Use the action toolbar to quickly copy the text or wipe the editor clean." }
      ]}
      examples={[
        { name: "Tweet Length Compliance", desc: "Verify if your promotional message satisfies Twitter's 280-character boundary limits." },
        { name: "SEO Meta Descriptions", desc: "Verify if your search description is under the recommended 150-160 character ceiling." }
      ]}
      commonMistakes={[
        { title: "Trailing Whitespace", desc: "Some basic counters double-count trailing tabs or spaces. Our parser strips boundaries before evaluations." },
        { title: "Hyphenated Words", desc: "Words like 'privacy-first' are evaluated as one word block. Review counts if text uses heavy hyphenation." }
      ]}
      faq={[
        { q: "How is reading speed calculated?", a: "We assume an average adult reading velocity of 200 words per minute (WPM), rounding up to the nearest minute." },
        { q: "Is there a character limit?", a: "No. The editor can easily handle books up to 500,000 characters without browser memory lags." }
      ]}
    >
      <div className="space-y-6">
        
        {/* Stats Panel Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
          <div className="p-4 bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-850 rounded-xl text-center">
            <span className="text-[10px] uppercase tracking-wider font-bold text-gray-400 dark:text-gray-500 block">Words</span>
            <span className="text-xl md:text-2xl font-black text-gray-900 dark:text-white font-mono block mt-1">{stats.wordCount}</span>
          </div>

          <div className="p-4 bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-850 rounded-xl text-center">
            <span className="text-[10px] uppercase tracking-wider font-bold text-gray-400 dark:text-gray-500 block">Chars (all)</span>
            <span className="text-xl md:text-2xl font-black text-gray-900 dark:text-white font-mono block mt-1">{stats.charCount}</span>
          </div>

          <div className="p-4 bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-850 rounded-xl text-center">
            <span className="text-[10px] uppercase tracking-wider font-bold text-gray-400 dark:text-gray-500 block">Chars (no spc)</span>
            <span className="text-xl md:text-2xl font-black text-gray-900 dark:text-white font-mono block mt-1">{stats.charNoSpaces}</span>
          </div>

          <div className="p-4 bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-850 rounded-xl text-center">
            <span className="text-[10px] uppercase tracking-wider font-bold text-gray-400 dark:text-gray-500 block">Sentences</span>
            <span className="text-xl md:text-2xl font-black text-gray-900 dark:text-white font-mono block mt-1">{stats.sentenceCount}</span>
          </div>

          <div className="p-4 bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-850 rounded-xl text-center">
            <span className="text-[10px] uppercase tracking-wider font-bold text-gray-400 dark:text-gray-500 block">Paragraphs</span>
            <span className="text-xl md:text-2xl font-black text-gray-900 dark:text-white font-mono block mt-1">{stats.paragraphCount}</span>
          </div>

          <div className="p-4 bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-850 rounded-xl text-center">
            <span className="text-[10px] uppercase tracking-wider font-bold text-gray-400 dark:text-gray-500 block">Lines</span>
            <span className="text-xl md:text-2xl font-black text-gray-900 dark:text-white font-mono block mt-1">{stats.lineCount}</span>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex justify-between items-center pt-2">
          <div className="flex gap-2">
            <button
              onClick={loadSampleText}
              className="btn-secondary text-xs py-1.5 px-3 flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-500" /> Load Sample Text
            </button>
            <div className="flex items-center gap-1 text-[11px] text-gray-400 dark:text-gray-500 ml-2 font-mono">
              <Clock className="w-3.5 h-3.5" />
              <span>Est. Reading Time: {stats.readTimeMin} min</span>
            </div>
          </div>
          
          <div className="flex gap-2">
            <button
              onClick={handleCopy}
              className="btn-secondary text-xs py-1.5 px-3 flex items-center gap-1.5"
              disabled={!text}
            >
              <Clipboard className="w-3.5 h-3.5" />
              {copied ? 'Copied' : 'Copy Text'}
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

        {/* Text Area */}
        <div>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Type, write, or paste your copy text here to count characters, words, sentences..."
            rows={14}
            className="input-field leading-relaxed font-sans"
          />
        </div>

      </div>
    </ToolPageLayout>
  );
}
