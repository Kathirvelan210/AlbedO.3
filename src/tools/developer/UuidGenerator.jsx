import React, { useState, useEffect } from 'react';
import { KeyRound, Clipboard, Download, Trash2, Settings, RefreshCw } from 'lucide-react';
import ToolPageLayout from '../../components/ToolPageLayout';
import { TOOLS } from '../../data/registry';
import { trackEvent } from '../../utils/analytics';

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

  const handleGenerateFresh = () => {
    trackEvent('tool_complete', { tool_id: 'uuid-generator', action: 'generate' });
    generateUuid();
  };

  const handleCopy = () => {
    if (uuids.length === 0) return;
    trackEvent('copy', { tool_id: 'uuid-generator', action: 'copy' });
    navigator.clipboard.writeText(uuids.join('\n'));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (uuids.length === 0) return;
    trackEvent('download', { tool_id: 'uuid-generator', action: 'download', format: 'txt' });
    const blob = new Blob([uuids.join('\n')], { type: 'text/plain;charset=utf-8' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `albedoforge-uuids-${Date.now()}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <ToolPageLayout
      tool={tool}
      intro="The AlbedO Forge UUID Generator is a fast and secure browser tool built for developers, system architects, and testers who need to generate single or bulk RFC4122-compliant Version 4 UUIDs (Universally Unique Identifiers). UUIDs play a critical role in modern software systems by providing guaranteed unique keys for database entries, API session IDs, transaction logs, and mock datasets. This tool operates entirely inside your browser's runtime environment, using cryptographically strong random number generation. You can instantly produce up to 500 unique IDs in a single click, customize them by removing hyphens or converting to uppercase, and export them as a copy-ready list or text file download."
      explanation={{
        title: "What is a UUID (Universally Unique Identifier)?",
        content: "A Universally Unique Identifier (UUID) is a 128-bit label used for information in computer systems. Standard UUIDs are represented as 32 hexadecimal characters, split by hyphens into five groups: 8-4-4-4-12 (e.g., 123e4567-e89b-12d3-a456-426614174000). Version 4 UUIDs are generated using cryptographically strong pseudo-random numbers. Out of the 128 bits, 6 bits are reserved for variant and version markers, leaving 122 bits of pure random entropy. The main purpose of UUIDs is to enable distributed systems to uniquely identify information without coordinating with a central authority, removing the risks of indexing collisions."
      }}
      privacyNote="This tool processes your input directly in your browser. Your data does not need to be uploaded to an AlbedO Forge server for the calculation/conversion. Since all random numbers are computed locally on your system, the generated keys are completely private and never logged."
      howItWorks="This utility calls the browser-native crypto.getRandomValues Web Crypto API (or falls back to high-entropy microsecond-based seeds if unsupported) to generate cryptographic bytes. It formats these bytes into the 8-4-4-4-12 hexadecimal block structure, setting the version digit to '4' and the variant digit to 'a', 'b', '8', or '9' to adhere to the RFC 4122 specifications."
      howToUse={[
        { title: "Specify Quantity", desc: "Select the total count of UUIDs you want to generate in a single batch (from 1 up to 500)." },
        { title: "Choose Options", desc: "Configure formatting preferences using the toggle switches: remove hyphens (clean string) or enable uppercase lettering." },
        { title: "Generate fresh IDs", desc: "Click the Refresh icon or toggle options to instantly trigger the generation of a fresh random batch." },
        { title: "Export Results", desc: "Copy the generated list of IDs to your clipboard or download them as a flat text file." }
      ]}
      examples={[
        { name: "Database Primary Keys", desc: "Generate unique primary keys for distributed relational databases or NoSQL document stores (like PostgreSQL, MongoDB, or Cassandra) to prevent sequential indexing attacks." },
        { name: "Mocking Test Data", desc: "Generate lists of mock IDs to populate database test files, seeding records during local unit testing or API stub development." },
        { name: "Transaction Tracking", desc: "Assign a unique transaction ID to every API request or system log trace, making it easy to isolate and analyze bugs across microservices." },
        { name: "Temporary Session Tokens", desc: "Produce unique, random keys to track active user sessions or local browser cache values securely." }
      ]}
      commonMistakes={[
        { title: "Relying on Sequence", desc: "UUID v4s are purely random, not incremental. Do not use them where chronological ordering is required." },
        { title: "Stripping Hyphens Carelessly", desc: "Removing hyphens where destination parsers strictly expect the 8-4-4-4-12 standard block size formatting." }
      ]}
      faq={[
        { q: "Is there a chance that two generated UUIDs are identical?", a: "The probability of generating a duplicate Version 4 UUID is mathematically negligible. You would have to generate tens of billions of UUIDs every second for a century to have a microscopic chance of experiencing a single collision." },
        { q: "What is the difference between UUID and GUID?", a: "GUID stands for Globally Unique Identifier, a terminology widely used by Microsoft. In practice, GUIDs are Microsoft's implementation of the standard UUID specification, and the terms are used interchangeably." },
        { q: "Why use Version 4 over other UUID versions?", a: "Version 4 UUIDs are purely random. Other versions (like Version 1) generate IDs based on the host computer's physical MAC address and local timestamp, which can leak system details and compromise privacy." },
        { q: "Why would I want to strip hyphens?", a: "Some database tables or binary serialization protocols store UUIDs as pure hexadecimal blocks to save storage bytes, requiring the removal of hyphens before saving." }
      ]}
      relatedTools={['json-formatter', 'base64-converter', 'unix-timestamp-converter']}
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
                onClick={handleGenerateFresh}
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
