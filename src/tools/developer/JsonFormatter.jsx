import React, { useState } from 'react';
import { FileJson, Clipboard, Download, Trash2, CheckCircle2, AlertCircle, Sparkles } from 'lucide-react';
import ToolPageLayout from '../../components/ToolPageLayout';
import { TOOLS } from '../../data/registry';

export default function JsonFormatter() {
  const tool = TOOLS.find(t => t.id === 'json-formatter');
  const [inputJson, setInputJson] = useState('');
  const [outputJson, setOutputJson] = useState('');
  const [indentSize, setIndentSize] = useState('2');
  
  // Validation status
  const [status, setStatus] = useState(null); // 'success', 'error', or null
  const [errorDetails, setErrorDetails] = useState('');
  const [copied, setCopied] = useState(false);

  const sampleJson = `{
  "site": "AlbedO.3",
  "toolbox": true,
  "features": [
    "Privacy-first processing",
    "Instant copy & download",
    "Tailwind Dark theme",
    "Fast lightweight ESM bundle"
  ],
  "rating": 10
}`;

  const loadSample = () => {
    setInputJson(sampleJson);
    validateAndProcess(sampleJson, indentSize, 'format');
  };

  const validateAndProcess = (textVal, spaceVal, mode) => {
    const rawVal = textVal || '';
    if (!rawVal.trim()) {
      setOutputJson('');
      setStatus(null);
      setErrorDetails('');
      return;
    }

    try {
      const parsed = JSON.parse(rawVal);
      setStatus('success');
      setErrorDetails('');

      if (mode === 'format') {
        const indent = spaceVal === 'tab' ? '\t' : parseInt(spaceVal, 10);
        const formatted = JSON.stringify(parsed, null, indent);
        setOutputJson(formatted);
      } else if (mode === 'minify') {
        const minified = JSON.stringify(parsed);
        setOutputJson(minified);
      }
    } catch (err) {
      setStatus('error');
      setOutputJson('');
      
      // Parse Error messages to look user-friendly
      const errMsg = err.message || '';
      if (errMsg.includes('at position')) {
        setErrorDetails(`Invalid JSON. Syntax error: ${errMsg}. Check code surrounding specified character count.`);
      } else {
        setErrorDetails(`Invalid JSON. ${errMsg}`);
      }
    }
  };

  const handleTextChange = (e) => {
    const text = e.target.value;
    setInputJson(text);
    validateAndProcess(text, indentSize, 'format');
  };

  const handleIndentChange = (size) => {
    setIndentSize(size);
    validateAndProcess(inputJson, size, 'format');
  };

  const handleMinify = () => {
    validateAndProcess(inputJson, indentSize, 'minify');
  };

  const handleCopy = () => {
    if (!outputJson) return;
    navigator.clipboard.writeText(outputJson);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!outputJson) return;
    const blob = new Blob([outputJson], { type: 'application/json' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `albedo3-format-${Date.now()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleClear = () => {
    setInputJson('');
    setOutputJson('');
    setStatus(null);
    setErrorDetails('');
  };

  return (
    <ToolPageLayout
      tool={tool}
      privacyNote="JSON payloads are formatted inside standard web-assembly layers in memory. No network connection is opened or data transmitted."
      howItWorks="We execute JavaScript's native string engine parsing arrays (`JSON.parse` and `JSON.stringify`). If strings fail, browser-native parser errors are captured and returned in real-time."
      howToUse={[
        { title: "Input Text", desc: "Paste your raw JSON text into the left text box, or click 'Load Sample'." },
        { title: "Choose Indentation", desc: "Select 2 Spaces, 4 Spaces, or Tabs from the spacing options to auto-format." },
        { title: "Optional Minify", desc: "Click the Minify button to strip all whitespace and compress JSON to a single line." },
        { title: "Verify & Save", desc: "Inspect the validator banner. Copy output to clipboard or download it as a .json file." }
      ]}
      examples={[
        { name: "API Payload Formatting", desc: "Clean up messy, single-line outputs returned from standard HTTP REST API endpoints." },
        { name: "Config File Debugging", desc: "Paste your local .json files to verify keys, matching double-quotes, and catch trailing commas." }
      ]}
      commonMistakes={[
        { title: "Trailing Commas", desc: "JSON specifications do not allow commas after the last item in objects or arrays." },
        { title: "Single Quotes", desc: "Keys and string values in valid JSON must use double quotes ('\"'), never single quotes ('')." },
        { title: "Missing Curly Braces", desc: "Ensure opening braces '{' match closing braces '}' properly." }
      ]}
      faq={[
        { q: "Why did my formatting fail?", a: "Check the syntax error banner. JSON requires strict typing rules that are different from standard JavaScript objects." },
        { q: "Is there a file size limit?", a: "Browser memory handles files up to ~10MB smoothly. Beyond that, the browser tab may experience lag." }
      ]}
    >
      <div className="space-y-6">
        {/* Controls Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 dark:border-gray-800 pb-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">Spacing:</span>
            <div className="inline-flex rounded-lg border border-gray-250 dark:border-gray-800 p-0.5 bg-gray-50 dark:bg-gray-950">
              {['2', '4', 'tab'].map((size) => (
                <button
                  key={size}
                  onClick={() => handleIndentChange(size)}
                  className={`px-3 py-1 text-xs font-medium rounded-md transition-all duration-150 ${
                    indentSize === size
                      ? 'bg-white dark:bg-gray-800 text-blue-600 dark:text-blue-400 shadow-sm'
                      : 'text-gray-500 hover:text-gray-850 dark:text-gray-400 dark:hover:text-gray-200'
                  }`}
                >
                  {size === 'tab' ? 'Tabs' : `${size} Spaces`}
                </button>
              ))}
            </div>

            <button
              onClick={handleMinify}
              className="btn-secondary text-xs py-1.5 px-3 flex items-center gap-1.5"
              disabled={!inputJson}
            >
              Minify JSON
            </button>
          </div>

          <div className="flex gap-2">
            <button
              onClick={loadSample}
              className="btn-secondary text-xs py-1.5 px-3 flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              Load Sample
            </button>
            <button
              onClick={handleClear}
              className="btn-secondary text-xs py-1.5 px-3 flex items-center gap-1.5 text-rose-500 border-rose-200 hover:bg-rose-50 hover:text-rose-600 dark:border-rose-950/20 dark:hover:bg-rose-950/20"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear
            </button>
          </div>
        </div>

        {/* Text Areas */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Input Box */}
          <div className="space-y-1.5">
            <label className="label-text">Raw JSON Input</label>
            <textarea
              value={inputJson}
              onChange={handleTextChange}
              placeholder='Paste your raw JSON content here... e.g. {"name":"Albedo"}'
              rows={14}
              className="input-field font-mono text-xs leading-relaxed"
            />
          </div>

          {/* Output Box */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center">
              <label className="label-text">Formatted Output</label>
              {outputJson && (
                <div className="flex gap-2">
                  <button
                    onClick={handleCopy}
                    className="text-xs text-blue-650 hover:text-blue-700 dark:text-blue-400 flex items-center gap-1 font-medium bg-transparent"
                  >
                    <Clipboard className="w-3.5 h-3.5" />
                    {copied ? 'Copied' : 'Copy'}
                  </button>
                  <span className="text-gray-300 dark:text-gray-700">|</span>
                  <button
                    onClick={handleDownload}
                    className="text-xs text-blue-650 hover:text-blue-700 dark:text-blue-400 flex items-center gap-1 font-medium bg-transparent"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Download
                  </button>
                </div>
              )}
            </div>
            <textarea
              readOnly
              value={outputJson}
              placeholder="Your formatted JSON will appear here..."
              rows={14}
              className="input-field font-mono text-xs leading-relaxed bg-gray-50 dark:bg-gray-950/60 cursor-default"
            />
          </div>
        </div>

        {/* Status Indicator Banner */}
        {status === 'success' && (
          <div className="p-3 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/30 rounded-lg text-emerald-800 dark:text-emerald-400 text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            <span>Valid JSON payload. Correct syntax detected.</span>
          </div>
        )}

        {status === 'error' && (
          <div className="p-3 bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/30 rounded-lg text-rose-800 dark:text-rose-455 text-xs font-semibold flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-rose-500 mt-0.5 shrink-0" />
            <div className="space-y-1">
              <span className="block font-bold">Invalid JSON:</span>
              <span className="block text-gray-600 dark:text-gray-300 font-mono text-[11px] leading-relaxed">
                {errorDetails}
              </span>
            </div>
          </div>
        )}
      </div>
    </ToolPageLayout>
  );
}
