import React, { useState, useEffect } from 'react';
import { Sparkles, Clipboard, Trash2 } from 'lucide-react';
import ToolPageLayout from '../../components/ToolPageLayout';
import { TOOLS } from '../../data/registry';
import { trackEvent } from '../../utils/analytics';

const LOREM_WORDS = [
  'lorem', 'ipsum', 'dolor', 'sit', 'amet', 'consectetur', 'adipiscing', 'elit',
  'sed', 'do', 'eiusmod', 'tempor', 'incididunt', 'ut', 'labore', 'et', 'dolore',
  'magna', 'aliqua', 'ut', 'enim', 'ad', 'minim', 'veniam', 'quis', 'nostrud',
  'exercitation', 'ullamco', 'laboris', 'nisi', 'ut', 'aliquip', 'ex', 'ea',
  'commodo', 'consequat', 'duis', 'aute', 'irure', 'dolor', 'in', 'reprehenderit',
  'in', 'voluptate', 'velit', 'esse', 'cillum', 'dolore', 'eu', 'fugiat', 'nulla',
  'pariatur', 'excepteur', 'sint', 'occaecat', 'cupidatat', 'non', 'proident',
  'sunt', 'in', 'culpa', 'qui', 'officia', 'deserunt', 'mollit', 'anim', 'id', 'est',
  'laborum'
];

export default function LoremIpsumGenerator() {
  const tool = TOOLS.find(t => t.id === 'lorem-ipsum-generator');

  // Generator Options
  const [type, setType] = useState('paragraphs');
  const [count, setCount] = useState(3);
  const [startWithLorem, setStartWithLorem] = useState(true);
  const [wrapHtml, setWrapHtml] = useState(false);
  
  const [result, setResult] = useState('');
  const [copied, setCopied] = useState(false);

  const generateSentence = () => {
    const len = Math.floor(Math.random() * 10) + 6; // 6 to 15 words
    const sentence = [];
    for (let i = 0; i < len; i++) {
      const idx = Math.floor(Math.random() * LOREM_WORDS.length);
      sentence.push(LOREM_WORDS[idx]);
    }
    // Capitalize first letter and end with period
    const raw = sentence.join(' ');
    return raw.charAt(0).toUpperCase() + raw.slice(1) + '.';
  };

  const generateParagraph = () => {
    const len = Math.floor(Math.random() * 4) + 3; // 3 to 6 sentences
    const sentences = [];
    for (let i = 0; i < len; i++) {
      sentences.push(generateSentence());
    }
    return sentences.join(' ');
  };

  const generateLorem = () => {
    const limit = Math.min(Math.max(count, 1), 100);
    let output = [];

    if (type === 'paragraphs') {
      for (let i = 0; i < limit; i++) {
        output.push(generateParagraph());
      }
      
      // Inject starting lorem if toggled
      if (startWithLorem && output.length > 0) {
        output[0] = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. ' + output[0].charAt(0).toLowerCase() + output[0].slice(1);
      }

      if (wrapHtml) {
        output = output.map(p => `<p>${p}</p>`);
      }
      setResult(output.join(wrapHtml ? '\n\n' : '\n\n'));

    } else if (type === 'sentences') {
      for (let i = 0; i < limit; i++) {
        output.push(generateSentence());
      }
      if (startWithLorem && output.length > 0) {
        output[0] = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. ' + output[0].charAt(0).toLowerCase() + output[0].slice(1);
      }
      setResult(output.join(' '));

    } else {
      // Words
      const list = [];
      if (startWithLorem) {
        list.push('lorem', 'ipsum', 'dolor', 'sit', 'amet');
      }
      while (list.length < limit) {
        const idx = Math.floor(Math.random() * LOREM_WORDS.length);
        list.push(LOREM_WORDS[idx]);
      }
      const raw = list.slice(0, limit).join(' ');
      setResult(raw.charAt(0).toUpperCase() + raw.slice(1));
    }
  };

  useEffect(() => {
    generateLorem();
  }, [type, count, startWithLorem, wrapHtml]);

  const handleGenerateFresh = () => {
    trackEvent('tool_complete', { tool_id: 'lorem-ipsum-generator', action: 'generate' });
    generateLorem();
  };

  const handleCopy = () => {
    if (!result) return;
    trackEvent('copy', { tool_id: 'lorem-ipsum-generator', action: 'copy' });
    navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <ToolPageLayout
      tool={tool}
      intro="The AlbedO Forge Lorem Ipsum Generator is a simple yet powerful design tool created for web developers, graphic designers, UI/UX engineers, and content layout editors. In the early stages of design, focusing on the visual layout rather than reading the copy is essential for objective feedback. This utility helps you generate clean, random placeholder text (also known as dummy text) formatted as paragraphs, sentences, or individual words. You can generate up to 100 items, toggle wrapping HTML paragraph tags (<p>) for direct markup pasting, and choose whether to start with the standard 'Lorem ipsum dolor sit amet' introductory phrase. Everything is calculated in browser memory instantly."
      explanation={{
        title: "What is Lorem Ipsum and Why is it Used?",
        content: "Lorem Ipsum is standard placeholder text used in the publishing and graphic design industries to demonstrate the visual form of a document or typeface without relying on meaningful content. The text is derived from sections of Cicero's classical Latin literature, 'De Finibus Bonorum et Malorum' (The Extremes of Good and Evil), written in 45 BC, but scrambled to be completely nonsensical. Designers use Lorem Ipsum because it provides a relatively normal distribution of letters, word lengths, and sentence structures, making it look like readable English. This prevents clients or viewers from getting distracted by reading the draft copy instead of reviewing the visual layouts, grids, and typography of the design."
      }}
      privacyNote="This tool processes your input directly in your browser. Your data does not need to be uploaded to an AlbedO Forge server for the calculation/conversion. All text structures and paragraph builds are calculated locally in your browser memory."
      howItWorks="This tool works by storing a dictionary array of standard scrambled Latin words. Based on your settings, it uses pseudo-random algorithms to construct sentences of varying lengths (averaging 8 to 15 words) and group sentences into paragraphs. If HTML formatting is enabled, it wraps each paragraph block inside <p> ... </p> elements."
      howToUse={[
        { title: "Select Output Type", desc: "Choose whether you want to generate individual words, complete sentences, or fully formatted paragraphs." },
        { title: "Define Quantity", desc: "Input the number of items you need (supports batches up to 100 items at a time)." },
        { title: "Configure Format Settings", desc: "Toggle options to wrap paragraphs in HTML <p> tags or force the classic introductory phrase." },
        { title: "Copy the Result", desc: "Click the Copy button to immediately save the generated placeholder text to your clipboard." }
      ]}
      examples={[
        { name: "Web Template Layouts", desc: "Generate 5 paragraphs wrapped in HTML tags, then paste the output directly into your HTML/React templates to test padding, margins, and layout grids." },
        { name: "Wireframe & UI Design Mockups", desc: "Generate short sentences to populate cards, mock alerts, navigation links, or user profiles in tools like Figma or Adobe XD." },
        { name: "Typography Specimen Sheets", desc: "Generate a list of 50 words to test font rendering, letter-spacing, line-height, and general readability of a new font face." }
      ]}
      commonMistakes={[
        { title: "Over-sizing words", desc: "Generating 100 paragraphs might lead to visual text clutter. Keep test blocks concise." }
      ]}
      faq={[
        { q: "Is Lorem Ipsum actual Latin?", a: "No. Although it uses words derived from Latin roots, the text is completely scrambled and has no coherent meaning. It is designed to be nonsensical placeholder text." },
        { q: "Why not use English for placeholder text?", a: "If placeholder text is in readable English (e.g., 'This is a sample sentence'), readers will subconsciously focus on reading the sentences, distracting them from assessing the visual design, grid alignment, or typography." },
        { q: "Can I generate HTML tags with the text?", a: "Yes, you can enable the 'HTML Paragraphs' option. This wraps each generated paragraph in standard <p> and </p> tags, making it ready to be pasted directly into code editors." },
        { q: "What is the history of Lorem Ipsum?", a: "It was adapted from a treatise on the theory of ethics written by Cicero in 45 BC. A printer scrambled parts of it in the 1500s to make a type specimen book, and it has remained the industry standard ever since." }
      ]}
      relatedTools={['word-counter', 'case-converter']}
    >
      <div className="space-y-6">
        
        {/* Controls */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-b border-gray-100 dark:border-gray-800 pb-4">
          <div className="space-y-4">
            <h3 className="font-bold text-sm text-gray-900 dark:text-white font-mono uppercase tracking-wider">
              Options
            </h3>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="label-text">Type</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className="input-field text-xs py-1.5"
                >
                  <option value="paragraphs">Paragraphs</option>
                  <option value="sentences">Sentences</option>
                  <option value="words">Words</option>
                </select>
              </div>
              <div>
                <label className="label-text">Count (1-100)</label>
                <input
                  type="number"
                  min="1"
                  max="100"
                  value={count}
                  onChange={(e) => setCount(parseInt(e.target.value, 10) || 1)}
                  className="input-field text-xs py-1.5"
                />
              </div>
            </div>

            {/* Checkbox toggles */}
            <div className="grid grid-cols-2 gap-3">
              <label className="flex items-center gap-2.5 p-3 rounded-lg border border-gray-250 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-900/30 cursor-pointer">
                <input
                  type="checkbox"
                  checked={startWithLorem}
                  onChange={(e) => setStartWithLorem(e.target.checked)}
                  className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-xs font-semibold text-gray-705 dark:text-gray-300">Start with "Lorem..."</span>
              </label>

              {type === 'paragraphs' && (
                <label className="flex items-center gap-2.5 p-3 rounded-lg border border-gray-250 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-900/30 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={wrapHtml}
                    onChange={(e) => setWrapHtml(e.target.checked)}
                    className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-xs font-semibold text-gray-705 dark:text-gray-300">Wrap in &lt;p&gt; tags</span>
                </label>
              )}
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex flex-col justify-end gap-3">
            <button
              onClick={handleGenerateFresh}
              className="btn-primary text-xs py-2.5 flex items-center justify-center gap-1.5"
            >
              <Sparkles className="w-4 h-4" /> Generate
            </button>
            <div className="flex gap-2">
              <button
                onClick={handleCopy}
                className="btn-secondary flex-grow text-xs py-2.5 flex items-center justify-center gap-1.5"
                disabled={!result}
              >
                <Clipboard className="w-4 h-4" /> {copied ? 'Copied' : 'Copy Output'}
              </button>
              <button
                onClick={() => setResult('')}
                className="btn-secondary text-xs py-2.5 px-4 text-rose-500 hover:bg-rose-50 dark:border-rose-950/20"
                disabled={!result}
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Output */}
        <div className="space-y-1.5">
          <label className="label-text font-semibold">Generated Lorem Ipsum</label>
          <textarea
            readOnly
            value={result}
            rows={10}
            className="input-field font-sans text-xs leading-relaxed bg-gray-50 dark:bg-gray-950/60 select-all cursor-default"
          />
        </div>

      </div>
    </ToolPageLayout>
  );
}
