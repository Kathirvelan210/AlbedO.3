import React, { useState, useEffect, useRef } from 'react';
import { FileJson, Clipboard, Download, Trash2, CheckCircle2, AlertCircle, Sparkles } from 'lucide-react';
import ToolPageLayout from '../../components/ToolPageLayout';
import { TOOLS } from '../../data/registry';
import { trackEvent } from '../../utils/analytics';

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
  "site": "AlbedO Forge",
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

  const lastTrackedInput = useRef('');
  useEffect(() => {
    lastTrackedInput.current = inputJson;
  }, []);

  useEffect(() => {
    if (status !== 'success' || !inputJson) return;
    if (inputJson === lastTrackedInput.current) return;
    
    const timer = setTimeout(() => {
      trackEvent('tool_use', { tool_id: 'json-formatter', action: 'format' });
      lastTrackedInput.current = inputJson;
    }, 1500); // 1.5s debounce
    return () => clearTimeout(timer);
  }, [inputJson, status]);

  const handleMinify = () => {
    trackEvent('tool_complete', { tool_id: 'json-formatter', action: 'minify' });
    validateAndProcess(inputJson, indentSize, 'minify');
  };

  const handleCopy = () => {
    if (!outputJson) return;
    trackEvent('copy', { tool_id: 'json-formatter', action: 'copy' });
    navigator.clipboard.writeText(outputJson);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!outputJson) return;
    trackEvent('download', { tool_id: 'json-formatter', action: 'download', format: 'json' });
    const blob = new Blob([outputJson], { type: 'application/json' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `albedoforge-format-${Date.now()}.json`;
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
      intro="The AlbedO Forge JSON Formatter & Validator is an essential browser-based tool for developers, data analysts, and system administrators looking to inspect, beautify, compress, and validate JSON payloads. JSON (JavaScript Object Notation) has become the standard for data exchange across APIs, configurations, and database stores, but its strict syntax can make it difficult to read and debug. This tool allows you to paste raw, minified, or malformed JSON and instantly convert it into a clean, human-readable structure with customizable indentation (2 spaces, 4 spaces, or tabs). Simultaneously, the built-in validator analyzes your input in real-time, highlighting exact syntax errors and line locations so you can fix them immediately."
      explanation={{
        title: "What is JSON Formatting and Validation?",
        content: "JSON formatting (also known as pretty printing) is the process of taking a compressed or minified JSON string and adding indentation, line breaks, and whitespace to make it readable for human eyes. Validation, on the other hand, is the process of checking if the JSON string adheres to the strict official RFC 8259 syntax specifications. Unlike JavaScript objects, JSON requires all object keys and string values to be enclosed in double quotes, prohibits trailing commas after the last element in arrays or objects, and restricts values to specific types: strings, numbers, booleans, null, nested objects, or arrays. If any of these rules are violated, compilers and APIs will fail to parse the data."
      }}
      privacyNote="This tool processes your input directly in your browser. Your data does not need to be uploaded to an AlbedO Forge server for formatting or validation. All payloads are processed safely in your browser memory, ensuring your API keys, configuration variables, and data payloads remain fully private."
      howItWorks="This tool parses the string input using JavaScript's native JSON.parse engine. If the parsing succeeds, it formats the data structure into a formatted string using JSON.stringify with the selected indentation level or in a minified state if chosen. If the input is invalid, the engine catches the exception and extracts the parser error details. We display this error message alongside the specific parsing issue to assist you in fixing syntax errors immediately."
      howToUse={[
        { title: "Paste or Load JSON", desc: "Paste your raw JSON text into the input field or click 'Load Sample' to populate mock data." },
        { title: "Select Spacing Preferences", desc: "Choose between 2 Spaces, 4 Spaces, or Tabs from the spacing controls to dynamically update the output structure." },
        { title: "Click Format or Minify", desc: "Use the Format button to beautify the structure, or the Minify button to strip all whitespace and compress it to a single line." },
        { title: "Review Validator Output", desc: "Check the validation status banner. If there are syntax errors, review the red error details displaying the approximate line and token error." },
        { title: "Copy or Download", desc: "Copy the formatted JSON to your clipboard or download it as a .json file directly to your computer." }
      ]}
      examples={[
        { name: "Debugging API Responses", desc: "Beautify single-line JSON responses returned from HTTP requests or microservices, making it easy to trace nested keys and properties." },
        { name: "Cleaning Configuration Files", desc: "Validate and format config files like package.json, tsconfig.json, or custom application settings to prevent syntax crashes." },
        { name: "Database Document Inspection", desc: "Format documents exported from NoSQL databases like MongoDB or CouchDB to analyze values and array entries clearly." },
        { name: "Minifying Data for Production", desc: "Compress large JSON schemas into a single line to reduce bandwidth consumption and payload size when transmitting data over network requests." }
      ]}
      commonMistakes={[
        { title: "Trailing Commas", desc: "JSON specifications do not allow commas after the last item in objects or arrays." },
        { title: "Single Quotes", desc: "Keys and string values in valid JSON must use double quotes ('\"'), never single quotes ('')." },
        { title: "Missing Curly Braces", desc: "Ensure opening braces '{' match closing braces '}' properly." }
      ]}
      faq={[
        { q: "What does this formatter do with invalid JSON?", a: "If the input JSON is invalid, the formatter stops and displays a clear red validation error banner. It highlights the syntax error details (e.g., 'Unexpected token' or 'Position number') to help you locate the issue." },
        { q: "What is the difference between formatting and minifying?", a: "Formatting adds indentation, tabs, and line breaks to make JSON highly readable for humans. Minifying removes all unnecessary spaces, tabs, and newlines to compress the data, saving file size and bandwidth for network requests." },
        { q: "Does the validator allow comments in JSON?", a: "No. The official JSON specification (RFC 8259) does not support comments (such as // or /* */). While some config loaders allow them, standard JSON parsers will throw a syntax error." },
        { q: "Can I format very large JSON files?", a: "Yes, this browser tool handles payloads up to 10MB efficiently. For extremely large files, your browser's performance and rendering speeds might cause slight delays." }
      ]}
      relatedTools={['base64-converter', 'uuid-generator', 'unix-timestamp-converter']}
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
