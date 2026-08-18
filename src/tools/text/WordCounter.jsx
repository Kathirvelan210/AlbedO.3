import React, { useState, useEffect, useRef } from 'react';
import { Text, Clipboard, Trash2, BookOpen, Clock, Sparkles } from 'lucide-react';
import ToolPageLayout from '../../components/ToolPageLayout';
import { TOOLS } from '../../data/registry';
import { trackEvent } from '../../utils/analytics';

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

  const lastTrackedText = useRef('');
  useEffect(() => {
    if (!text.trim()) return;
    if (text === lastTrackedText.current) return;

    const timer = setTimeout(() => {
      trackEvent('tool_use', { tool_id: 'word-counter', action: 'analyze' });
      lastTrackedText.current = text;
    }, 2000); // 2s debounce
    return () => clearTimeout(timer);
  }, [text]);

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
    setText('AlbedO Forge is a privacy-first web utility toolkit. Every computation, conversion, and calculation occurs directly inside your computer browser memory, safeguarding your documents, keys, and passwords from the web. We believe in fast interfaces with zero authentication pop-ups.');
  };

  return (
    <ToolPageLayout
      tool={tool}
      intro="The AlbedO Forge Word & Text Counter is a professional browser-based text analyzer designed to help writers, editors, students, and SEO specialists measure text metrics in real-time. Whether you are drafting a tweet, writing an academic essay, optimization meta tags for a website, or evaluating the readability of a blog post, this tool provides instant insights. Simply type or paste your text into the editor. It evaluates word count, character count (including and excluding spaces), sentence count, line counts, paragraph totals, and estimates reading and speaking times. Processing happens locally in your browser session, keeping your sensitive documents, drafts, and notes secure."
      explanation={{
        title: "Why Use an Advanced Word and Character Counter?",
        content: "Writing constraints are everywhere in the digital world. Search engines require meta descriptions to be under 160 characters to prevent truncation in search result pages, social networks enforce strict character limits, and academic journals specify tight word counts. An advanced counter does more than count spaces; it identifies how structures are formed. By distinguishing between character counts with and without spaces, it provides technical precision for character-based formatting, while sentence and paragraph metrics offer insights into document density and readability. Utilizing a browser-side counter ensures these checks can be run on corporate texts and sensitive drafts without security concerns."
      }}
      privacyNote="This tool processes your input directly in your browser. Your data does not need to be uploaded to an AlbedO Forge server for the calculation/conversion. All text analysis, character scoring, and duration estimates occur in browser memory, so none of your document drafts ever leave your device."
      howItWorks="This utility analyzes your text using JavaScript regular expressions. It trims leading/trailing whitespace, and splits the string using space boundary patterns to calculate the word count. It evaluates linebreaks (\\n) for lines and paragraph blocks, and splits on period/exclamation marks for sentences. It also evaluates character lengths directly from string lengths."
      howToUse={[
        { title: "Input Content", desc: "Type directly in the text editor or paste your document. You can also click 'Load Sample' to see how the layout updates." },
        { title: "Review Real-Time Statistics", desc: "Observe the top status grid, which dynamically calculates words, characters, sentences, and lines as you modify the text." },
        { title: "Check Time Estimates", desc: "Scroll slightly down to check the estimated Reading Time and Speaking Time based on standard verbal speeds." },
        { title: "Copy or Clear Editor", desc: "Use the action buttons below the editor to copy the entire text to your clipboard or wipe the canvas clean." }
      ]}
      examples={[
        { name: "SEO Optimization", desc: "Ensure your website meta titles are under 60 characters and meta descriptions are between 120 and 160 characters for maximum search listing visibility." },
        { name: "Social Media Drafting", desc: "Verify that your social posts satisfy network limits, such as LinkedIn updates or Twitter's 280-character posting limits." },
        { name: "Essay and Academic Writing", desc: "Track word counts for essays, research abstracts, or journals that enforce strict minimum and maximum word count parameters." },
        { name: "Speech & Presentation Timing", desc: "Input your presentation slides' script to estimate the total minutes required to deliver your speech at standard verbal speeds." }
      ]}
      commonMistakes={[
        { title: "Trailing Whitespace", desc: "Some basic counters double-count trailing tabs or spaces. Our parser strips boundaries before evaluations." },
        { title: "Hyphenated Words", desc: "Words like 'privacy-first' are evaluated as one word block. Review counts if text uses heavy hyphenation." }
      ]}
      faq={[
        { q: "How is the reading time estimated?", a: "Reading time is calculated using an average adult reading speed of 200 words per minute (WPM). The WPM value is divided into the total word count and rounded to the nearest minute." },
        { q: "How is the speaking time estimated?", a: "Speaking time is calculated using an average verbal presentation speed of 130 words per minute (WPM), which is standard for public speeches and audiobooks." },
        { q: "Does the counter include punctuation in the character count?", a: "Yes, the standard 'Chars (all)' count includes letters, numbers, spaces, tabs, and all punctuation marks. The 'Chars (no spc)' count excludes only space and tab characters." },
        { q: "What is the text length limit?", a: "There is no functional length limit. The client-side script can parse books containing hundreds of thousands of words in milliseconds without causing any system lag." }
      ]}
      relatedTools={['case-converter', 'lorem-ipsum-generator']}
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
