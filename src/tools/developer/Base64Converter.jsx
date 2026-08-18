import React, { useState, useEffect, useRef } from 'react';
import { Binary, Clipboard, Download, Trash2, ArrowLeftRight, AlertCircle } from 'lucide-react';
import ToolPageLayout from '../../components/ToolPageLayout';
import { TOOLS } from '../../data/registry';
import { trackEvent } from '../../utils/analytics';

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

  const lastTrackedInput = useRef('');
  useEffect(() => {
    lastTrackedInput.current = inputText;
  }, []);

  useEffect(() => {
    if (!outputText || errorMsg) return;
    if (inputText === lastTrackedInput.current) return;

    const timer = setTimeout(() => {
      trackEvent('tool_use', { tool_id: 'base64-converter', action: mode });
      lastTrackedInput.current = inputText;
    }, 1500); // 1.5s debounce
    return () => clearTimeout(timer);
  }, [inputText, outputText, errorMsg, mode]);

  const handleCopy = () => {
    if (!outputText) return;
    trackEvent('copy', { tool_id: 'base64-converter', action: 'copy' });
    navigator.clipboard.writeText(outputText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!outputText) return;
    trackEvent('download', { tool_id: 'base64-converter', action: 'download', format: 'txt' });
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
      intro="The AlbedO Forge Base64 Encoder & Decoder is a high-speed, secure web utility designed to translate plain text into Base64 format and decode encoded strings back to readable text. Base64 encoding is widely used in software development, web APIs, and email protocols to represent binary data in a safe, standard ASCII text format, preventing character corruption during transit. Whether you are formatting authorization headers (like Basic Auth credentials), safe-escaping special HTML characters, or parsing web strings, this local tool processes everything instantly. Since it runs client-side in your sandbox, you can decode private configuration variables, API keys, or authorization tokens without worrying about data leakage."
      explanation={{
        title: "What is Base64 Encoding and Decoding?",
        content: "Base64 is a binary-to-text encoding scheme that represents binary data in an ASCII string format. It does this by dividing every three bytes (24 bits) of data into four 6-bit groups. Each 6-bit group is then mapped to one of 64 characters in the Base64 alphabet: uppercase letters (A-Z), lowercase letters (a-z), numerals (0-9), and the '+' and '/' symbols, with '=' used as padding at the end when the data length is not a multiple of 3 bytes. Base64 is not a form of encryption and provides zero security or data obfuscation; it is strictly an encoding mechanism used to ensure that data remains intact without modification when sent over systems that only support text transport protocols."
      }}
      privacyNote="This tool processes your input directly in your browser. Your data does not need to be uploaded to an AlbedO Forge server for the calculation/conversion. All encoding and decoding operations are completed instantly in memory, keeping your sensitive passwords and API payloads safe."
      howItWorks="The encoder converts your text into a UTF-8 byte array. It groups these bytes into 24-bit chunks, divides them into four 6-bit index numbers, and references the standard Base64 character index table. If the bytes do not align, it pads the output with '=' signs. The decoder reverses the steps by parsing the Base64 index values, converting them back to 8-bit bytes, and compiling them into a readable UTF-8 string."
      howToUse={[
        { title: "Select Operation Mode", desc: "Use the toggle buttons at the top to choose either 'Encode Text' or 'Decode Text'." },
        { title: "Input Content", desc: "Type or paste your source text or Base64 string into the input text area." },
        { title: "Monitor Real-Time Validation", desc: "When decoding, the tool validates the input. If it encounters invalid characters or bad padding lengths, it will display a warning banner." },
        { title: "Copy or Download Result", desc: "Click the Copy button to place the processed output onto your clipboard, or click Download to save the result as a text file." }
      ]}
      examples={[
        { name: "Basic Authorization Headers", desc: "Encode username and password combinations in the format 'username:password' to generate keys for HTTP header authorization fields." },
        { name: "Safely Transferring HTML Snippets", desc: "Encode raw HTML or script tags into Base64 to safely transmit code inside database rows or API queries without triggering web firewall filters." },
        { name: "Data URI Schemes", desc: "Convert short texts or small binary parameters into encoded strings for embedding in web page styles or configuration files." },
        { name: "Parsing Legacy API Payloads", desc: "Decode encoded configuration payloads or log values returned by legacy email systems that transmit payloads via MIME." }
      ]}
      commonMistakes={[
        { title: "Corrupt Padding", desc: "Omitting the '=' padding signs at the end of decoded strings. Base64 strings must have lengths divisible by 4." },
        { title: "Non-Base64 Characters", desc: "Including whitespace, linebreaks, or system characters in your hashes. Clean the hashes before decoding." }
      ]}
      faq={[
        { q: "Is Base64 secure for sensitive data?", a: "No. Base64 is not encryption. It is a standard encoding format, and anyone can decode a Base64 string back to plain text instantly. Do not use it as a substitute for cryptographic security." },
        { q: "What does the '=' padding at the end mean?", a: "Base64 processes data in blocks of 24 bits (3 characters). If the final chunk of data is only 8 or 16 bits long, '=' padding characters are appended to the end to ensure the output string's length is a multiple of 4." },
        { q: "What characters are valid in Base64?", a: "Valid characters include A-Z, a-z, 0-9, '+', and '/'. The padding character '=' is allowed only at the very end of the string. Whitespace or line breaks are ignored by most decoders but are cleaned by our tool." },
        { q: "Why do I get a decoding warning?", a: "This happens if you attempt to decode a string that contains characters outside the Base64 alphabet or has incorrect padding length. Double-check that your input string hasn't been truncated." }
      ]}
      relatedTools={['json-formatter', 'uuid-generator', 'unix-timestamp-converter']}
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
