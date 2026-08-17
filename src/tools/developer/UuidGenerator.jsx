import React, { useState, useEffect } from 'react';
import { KeyRound, Clipboard, Download, Trash2, Settings, RefreshCw } from 'lucide-react';
import ToolPageLayout from '../../components/ToolPageLayout';
import { TOOLS } from '../../data/registry';

export default function UuidGenerator() {
  const tool = TOOLS.find(t => t.id === 'uuid-generator');

  // Generator Options
  const [count, setCount] = useState(5);
  const [useUppercase, setUseUppercase] = useState(false);
  const [useHyphens, setUseHyphens] = useState(true);
  
  // Results
  const [uuids, setUuids] = useState([]);
  const [copied, setCopied] = useState(false);

  const generateUuid = () => {
    // Standard RFC4122 v4 generator
    const uuidv4 = () => {
      if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
        return crypto.randomUUID();
      }
      return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
        const r = (Math.random() * 16) | 0;
        const v = c === 'x' ? r : (r & 0x3) | 0x8;
        return v.toString(16);
      });
    };

    const list = [];
    const limit = Math.min(Math.max(count, 1), 500); // Sanitize range
    
    for (let i = 0; i < limit; i++) {
      let raw = uuidv4();
      if (!useHyphens) {
        raw = raw.replace(/-/g, '');
      }
      if (useUppercase) {
        raw = raw.toUpperCase();
      } else {
        raw = raw.toLowerCase();
      }
      list.push(raw);
    }
    setUuids(list);
  };

  useEffect(() => {
    generateUuid();
  }, [count, useUppercase, useHyphens]);

  const handleCopy = () => {
    if (uuids.length === 0) return;
    navigator.clipboard.writeText(uuids.join('\n'));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (uuids.length === 0) return;
    const blob = new Blob([uuids.join('\n')], { type: 'text/plain;charset=utf-8' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `albedo3-uuids-${Date.now()}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <ToolPageLayout
      tool={tool}
      privacyNote="UUIDs are compiled locally in memory using standard entropy values. No keys are logged or saved."
      howItWorks="We load cryptographic random pools. This satisfies RFC4122 standards where 122 bits represent absolute random entropy, ensuring negligible collision probability."
      howToUse={[
        { title: "Choose Quantity", desc: "Select the number of UUIDs you want to generate (supports bulk size up to 500)." },
        { title: "Configure Format", desc: "Toggle uppercase letters or strip hyphens to match database schema configurations." },
        { title: "Regenerate", desc: "Click the refresh icon to compile a fresh set of identifiers." },
        { title: "Export Results", desc: "Copy the entire list to your clipboard or download them as a clean text file." }
      ]}
      examples={[
        { name: "Database Primary Keys", desc: "Bulk generate non-sequential keys to index transactions safely in distributed tables like PostgreSQL or MongoDB." },
        { name: "Mocking Test Data", desc: "Create large batches of unique identifiers to mock API user entities during client unit tests." }
      ]}
      commonMistakes={[
        { title: "Relying on Sequence", desc: "UUID v4s are purely random, not incremental. Do not use them where chronological ordering is required." },
        { title: "Stripping Hyphens Carelessly", desc: "Removing hyphens where destination parsers strictly expect the 8-4-4-4-12 standard block size formatting." }
      ]}
      faq={[
        { q: "What is the collision probability?", a: "To have a 50% chance of a single collision, you would need to generate 1 billion UUIDs every second for about 85 years." },
        { q: "Which UUID version is this?", a: "This produces Version 4, which is purely random (unlike Version 1 which exposes MAC addresses and timestamps)." }
      ]}
    >
      <div className="space-y-6">
        
        {/* Controls Panel */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-b border-gray-100 dark:border-gray-800 pb-4">
          <div className="space-y-4">
            <h3 className="font-bold text-sm text-gray-900 dark:text-white font-mono flex items-center gap-1.5">
              <Settings className="w-4 h-4 text-blue-500" /> Options
            </h3>
            
            {/* Count Input */}
            <div>
              <label className="label-text">Number of UUIDs to Generate (1 - 500)</label>
              <input
                type="number"
                min="1"
                max="500"
                value={count}
                onChange={(e) => setCount(parseInt(e.target.value, 10) || 1)}
                className="input-field"
              />
            </div>

            {/* Checkbox toggles */}
            <div className="grid grid-cols-2 gap-3">
              <label className="flex items-center gap-2.5 p-3 rounded-lg border border-gray-250 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-900/30 cursor-pointer">
                <input
                  type="checkbox"
                  checked={useUppercase}
                  onChange={(e) => setUseUppercase(e.target.checked)}
                  className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-xs font-semibold text-gray-700 dark:text-gray-300">UPPERCASE</span>
              </label>

              <label className="flex items-center gap-2.5 p-3 rounded-lg border border-gray-250 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-900/30 cursor-pointer">
                <input
                  type="checkbox"
                  checked={useHyphens}
                  onChange={(e) => setUseHyphens(e.target.checked)}
                  className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-xs font-semibold text-gray-700 dark:text-gray-300">Include Hyphens</span>
              </label>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex flex-col justify-end gap-3">
            <div className="flex gap-2">
              <button
                onClick={generateUuid}
                className="btn-primary flex-grow text-xs py-2.5 flex items-center justify-center gap-1.5"
              >
                <RefreshCw className="w-4 h-4" /> Generate Fresh List
              </button>
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleCopy}
                className="btn-secondary flex-grow text-xs py-2.5 flex items-center justify-center gap-1.5"
                disabled={uuids.length === 0}
              >
                <Clipboard className="w-4 h-4" /> {copied ? 'Copied' : 'Copy All'}
              </button>
              <button
                onClick={handleDownload}
                className="btn-secondary flex-grow text-xs py-2.5 flex items-center justify-center gap-1.5"
                disabled={uuids.length === 0}
              >
                <Download className="w-4 h-4" /> Download TXT
              </button>
            </div>
          </div>
        </div>

        {/* Results Area */}
        <div className="space-y-1.5">
          <label className="label-text font-semibold">Generated Outputs ({uuids.length})</label>
          <textarea
            readOnly
            rows={10}
            value={uuids.join('\n')}
            placeholder="No identifiers generated yet."
            className="input-field font-mono text-xs leading-relaxed bg-gray-50 dark:bg-gray-950/60 select-all cursor-default"
          />
        </div>

      </div>
    </ToolPageLayout>
  );
}
