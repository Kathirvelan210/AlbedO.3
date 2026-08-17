import React, { useState, useEffect } from 'react';
import { Binary, Clipboard, Download, Trash2, ArrowLeftRight, AlertCircle } from 'lucide-react';
import ToolPageLayout from '../../components/ToolPageLayout';
import { TOOLS } from '../../data/registry';

export default function Base64Converter() {
  const tool = TOOLS.find(t => t.id === 'base64-converter');

  // encode vs decode mode
  const [mode, setMode] = useState('encode');
  const [inputText, setInputText] = useState('');
  const [outputText, setOutputText] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [copied, setCopied] = useState(false);

  // Safe Unicode Base64 Encoding
  const unicodeBtoa = (str) => {
    try {
      const bytes = new TextEncoder().encode(str);
      const binString = String.fromCodePoint(...bytes);
      return btoa(binString);
    } catch (e) {
      throw new Error('UTF-8 characters encoding failed.');
    }
  };

  // Safe Unicode Base64 Decoding
  const unicodeAtob = (base64Str) => {
    try {
      const binString = atob(base64Str.trim());
      const bytes = Uint8Array.from(binString, (m) => m.codePointAt(0));
      return new TextDecoder().decode(bytes);
    } catch (e) {
      throw new Error('Invalid Base64 string. Please verify characters, characters length, and padding formatting.');
    }
  };

  const handleConvert = () => {
    setErrorMsg('');
    if (!inputText.trim()) {
      setOutputText('');
      return;
    }

    try {
      if (mode === 'encode') {
        const result = unicodeBtoa(inputText);
        setOutputText(result);
      } else {
        const result = unicodeAtob(inputText);
        setOutputText(result);
      }
    } catch (err) {
      setOutputText('');
      setErrorMsg(err.message || 'Conversion error occurred.');
    }
  };

  useEffect(() => {
    handleConvert();
  }, [inputText, mode]);

  const handleCopy = () => {
    if (!outputText) return;
    navigator.clipboard.writeText(outputText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!outputText) return;
    const filename = mode === 'encode' ? 'base64-encoded.txt' : 'base64-decoded.txt';
    const blob = new Blob([outputText], { type: 'text/plain;charset=utf-8' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleClear = () => {
    setInputText('');
    setOutputText('');
    setErrorMsg('');
  };

  const toggleMode = () => {
    setInputText(outputText); // swap values
    setMode(prev => (prev === 'encode' ? 'decode' : 'encode'));
  };

  return (
    <ToolPageLayout
      tool={tool}
      privacyNote="Encoding and decoding operations execute inside temporary JavaScript strings in memory. No inputs are transmitted or cached."
      howItWorks="The encoder parses your string into binary UTF-8 bytes, and maps groups of 6 bits to standard Base64 characters (A-Z, a-z, 0-9, +, /) with '=' character padding. The decoder reverses this mapping."
      howToUse={[
        { title: "Select Operation", desc: "Toggle between 'Encode Text to Base64' and 'Decode Base64 to Text'." },
        { title: "Input Content", desc: "Paste your raw text or base64 hash in the input box." },
        { title: "Verify Warnings", desc: "If decoding a corrupt string, warning banners will guide you to fix formatting issues." },
        { title: "Copy or Save", desc: "Use the action links to copy the result or download it as a raw text file." }
      ]}
      examples={[
        { name: "Web Header Keys", desc: "Encode basic API authorization details (e.g. username:password) for HTTP headers." },
        { name: "Binary Code Escaping", desc: "Safely wrap code snippets containing quotes or HTML symbols in a simple ASCII representation." }
      ]}
      commonMistakes={[
        { title: "Corrupt Padding", desc: "Omitting the '=' padding signs at the end of decoded strings. Base64 strings must have lengths divisible by 4." },
        { title: "Non-Base64 Characters", desc: "Including whitespace, linebreaks, or system characters in your hashes. Clean the hashes before decoding." }
      ]}
      faq={[
        { q: "Does this support image encoding?", a: "This version supports UTF-8 text sequences. Image-to-base64 converter layouts will be expanded in media updates." },
        { q: "Is Base64 encryption?", a: "No. Base64 is an encoding system designed to transfer binary data over text protocols. Anyone can decode it instantly." }
      ]}
    >
      <div className="space-y-6">
        
        {/* Toggle Mode Controls */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 dark:border-gray-800 pb-4">
          <div className="flex items-center gap-2 bg-gray-50 dark:bg-gray-950 p-1 border border-gray-250 dark:border-gray-800 rounded-lg">
            <button
              onClick={() => setMode('encode')}
              className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-all ${
                mode === 'encode'
                  ? 'bg-white dark:bg-gray-800 text-blue-600 dark:text-blue-400 shadow-sm'
                  : 'text-gray-500 hover:text-gray-850 dark:text-gray-400'
              }`}
            >
              Encode Text
            </button>
            <button
              onClick={() => setMode('decode')}
              className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-all ${
                mode === 'decode'
                  ? 'bg-white dark:bg-gray-800 text-blue-600 dark:text-blue-400 shadow-sm'
                  : 'text-gray-500 hover:text-gray-850 dark:text-gray-400'
              }`}
            >
              Decode Base64
            </button>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={toggleMode}
              className="btn-secondary text-xs py-1.5 px-3 flex items-center gap-1.5"
              disabled={!outputText}
              title="Swap input and output"
            >
              <ArrowLeftRight className="w-3.5 h-3.5" /> Swap
            </button>
            <button
              onClick={handleClear}
              className="btn-secondary text-xs py-1.5 px-3 flex items-center gap-1.5 text-rose-500 border-rose-205 hover:bg-rose-50 dark:border-rose-950/20 dark:hover:bg-rose-950/20"
            >
              <Trash2 className="w-3.5 h-3.5" /> Clear
            </button>
          </div>
        </div>

        {/* Text Area Columns */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Input Panel */}
          <div className="space-y-1.5">
            <label className="label-text">
              {mode === 'encode' ? 'Raw Text Input (UTF-8)' : 'Base64 Input String'}
            </label>
            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={
                mode === 'encode'
                  ? 'Type or paste raw text to encode...'
                  : 'Paste base64 code block to decode... e.g. SGVsbG8='
              }
              rows={12}
              className="input-field font-mono text-xs leading-relaxed"
            />
          </div>

          {/* Output Panel */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center">
              <label className="label-text">
                {mode === 'encode' ? 'Base64 Result' : 'Readable Text Result'}
              </label>
              {outputText && (
                <div className="flex gap-2">
                  <button
                    onClick={handleCopy}
                    className="text-xs text-blue-650 hover:text-blue-700 dark:text-blue-400 flex items-center gap-1 font-medium bg-transparent"
                  >
                    <Clipboard className="w-3.5 h-3.5" />
                    {copied ? 'Copied' : 'Copy'}
                  </button>
                  <span className="text-gray-305 dark:text-gray-700">|</span>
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
              value={outputText}
              placeholder="Result will appear here automatically..."
              rows={12}
              className="input-field font-mono text-xs leading-relaxed bg-gray-50 dark:bg-gray-950/60 cursor-default"
            />
          </div>
        </div>

        {/* Decoder Padding Error Alert */}
        {errorMsg && (
          <div className="p-3 bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/30 rounded-lg text-rose-800 dark:text-rose-455 text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

      </div>
    </ToolPageLayout>
  );
}
