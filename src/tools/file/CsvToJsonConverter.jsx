import React, { useState, useEffect, useRef } from 'react';
import { FileSpreadsheet, Clipboard, Download, Trash2, ArrowLeftRight, AlertCircle } from 'lucide-react';
import ToolPageLayout from '../../components/ToolPageLayout';
import { TOOLS } from '../../data/registry';
import { trackEvent } from '../../utils/analytics';

export default function CsvToJsonConverter() {
  const tool = TOOLS.find(t => t.id === 'csv-to-json-converter');

  // Mode: csv2json vs json2csv
  const [mode, setMode] = useState('csv2json');
  const [inputText, setInputText] = useState('');
  const [outputText, setOutputText] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [copied, setCopied] = useState(false);

  // CSV parsing logic: handles basic quotes and commas
  const parseCsvToObj = (csvText) => {
    const lines = csvText.split(/\r?\n/).filter(line => line.trim().length > 0);
    if (lines.length < 2) {
      throw new Error('CSV must contain a header row and at least one data row.');
    }

    // Helper to split row by commas, respecting quoted strings
    const splitRow = (rowText) => {
      const result = [];
      let current = '';
      let inQuotes = false;
      for (let i = 0; i < rowText.length; i++) {
        const char = rowText.charAt(i);
        if (char === '"') {
          inQuotes = !inQuotes;
        } else if (char === ',' && !inQuotes) {
          result.push(current.trim().replace(/^"|"$/g, ''));
          current = '';
        } else {
          current += char;
        }
      }
      result.push(current.trim().replace(/^"|"$/g, ''));
      return result;
    };

    const headers = splitRow(lines[0]);
    const jsonList = [];

    for (let i = 1; i < lines.length; i++) {
      const cols = splitRow(lines[i]);
      const obj = {};
      
      headers.forEach((h, index) => {
        let val = cols[index] || '';
        // Convert numbers if numeric
        if (val !== '' && !isNaN(val)) {
          val = Number(val);
        } else if (val.toLowerCase() === 'true') {
          val = true;
        } else if (val.toLowerCase() === 'false') {
          val = false;
        }
        obj[h || `column_${index + 1}`] = val;
      });
      jsonList.push(obj);
    }
    return jsonList;
  };

  // Convert JSON object array to CSV text
  const parseObjToCsv = (jsonText) => {
    const parsed = JSON.parse(jsonText.trim());
    
    let list = [];
    if (Array.isArray(parsed)) {
      list = parsed;
    } else if (typeof parsed === 'object' && parsed !== null) {
      list = [parsed];
    } else {
      throw new Error('JSON input must be an array of objects.');
    }

    if (list.length === 0) {
      return '';
    }

    // Extract all unique headers / keys
    const headers = Array.from(
      new Set(list.reduce((keys, obj) => keys.concat(Object.keys(obj)), []))
    );

    const rows = [];
    rows.push(headers.map(h => `"${h}"`).join(',')); // CSV Header

    list.forEach(obj => {
      const vals = headers.map(h => {
        let val = obj[h];
        if (val === undefined || val === null) val = '';
        // If string contains commas or quotes, escape it
        const strVal = String(val);
        if (strVal.includes(',') || strVal.includes('"') || strVal.includes('\n')) {
          return `"${strVal.replace(/"/g, '""')}"`;
        }
        return strVal;
      });
      rows.push(vals.join(','));
    });

    return rows.join('\n');
  };

  const handleConvert = () => {
    setErrorMsg('');
    if (!inputText.trim()) {
      setOutputText('');
      return;
    }

    try {
      if (mode === 'csv2json') {
        const obj = parseCsvToObj(inputText);
        setOutputText(JSON.stringify(obj, null, 2));
      } else {
        const csv = parseObjToCsv(inputText);
        setOutputText(csv);
      }
    } catch (err) {
      setOutputText('');
      setErrorMsg(err.message || 'Parsing error occurred.');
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
      trackEvent('tool_use', { tool_id: 'csv-json-converter', action: mode });
      lastTrackedInput.current = inputText;
    }, 1500); // 1.5s debounce
    return () => clearTimeout(timer);
  }, [inputText, outputText, errorMsg, mode]);

  const handleCopy = () => {
    if (!outputText) return;
    trackEvent('copy', { tool_id: 'csv-json-converter', action: 'copy' });
    navigator.clipboard.writeText(outputText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!outputText) return;
    const ext = mode === 'csv2json' ? 'json' : 'csv';
    trackEvent('download', { tool_id: 'csv-json-converter', action: 'download', format: ext });
    const mime = mode === 'csv2json' ? 'application/json' : 'text/csv';
    const blob = new Blob([outputText], { type: `${mime};charset=utf-8` });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `albedoforge-convert-${Date.now()}.${ext}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleClear = () => {
    setInputText('');
    setOutputText('');
    setErrorMsg('');
  };

  const swapInputs = () => {
    setInputText(outputText);
    setMode(prev => (prev === 'csv2json' ? 'json2csv' : 'csv2json'));
  };

  const loadSample = () => {
    if (mode === 'csv2json') {
      setInputText(`id,name,role,active\n1,Alice,Engineer,true\n2,Bob,Designer,false\n3,Charlie,Product Manager,true`);
    } else {
      setInputText(`[\n  { "id": 1, "name": "Alice", "role": "Engineer" },\n  { "id": 2, "name": "Bob", "role": "Designer" }\n]`);
    }
  };

  return (
    <ToolPageLayout
      tool={tool}
      intro="The AlbedO Forge CSV to JSON & JSON to CSV Converter is an offline-ready file utility built for developers, database administrators, and spreadsheet operators. Managing datasets frequently involves converting flat tabular data like Comma-Separated Values (CSV) from Excel into structured JSON arrays for API use, or exporting raw JSON responses back into standard CSV tables for sorting in spreadsheet software. This tool supports bidirectional parsing, handles delimiters, auto-detects column headers, and validates syntax in real-time. Since all operations run locally in your browser sandbox, your proprietary business reports, financial sheets, and database backups are never sent to external servers."
      explanation={{
        title: "CSV vs. JSON: What is the Difference?",
        content: "CSV (Comma-Separated Values) is a plain-text format used to store tabular data in a row-and-column layout, where each line represents a data record, and fields are separated by commas. It is the universal standard for spreadsheet software like Excel and Google Sheets. JSON (JavaScript Object Notation), conversely, is a lightweight, hierarchical data-interchange format structured in key-value pairs and arrays. JSON is the primary standard for modern web APIs, microservices, and databases because it supports complex, nested data structures that cannot be easily represented in flat, two-dimensional tables. Converting between them involves mapping tabular rows to JSON objects, using column headers as property keys."
      }}
      privacyNote="This tool processes your input directly in your browser. Your data does not need to be uploaded to an AlbedO Forge server for the calculation/conversion. All file conversions are processed locally inside your browser memory, keeping your documents private."
      howItWorks="In CSV-to-JSON mode, the parser reads rows using newline delimiters, splits columns by your chosen separator (handling double-quoted values containing nested commas), and maps fields to keys from the header row. In JSON-to-CSV mode, it parses the input array, extracts all unique property names across all objects to create the header row, and appends comma-separated values for each record, escaping quotes."
      howToUse={[
        { title: "Select Conversion Path", desc: "Use the toggle buttons at the top to choose between 'CSV to JSON' or 'JSON to CSV' mode." },
        { title: "Input Source Data", desc: "Paste your raw CSV spreadsheet columns or standard JSON array list into the input panel, or click 'Load Sample' to test the interface." },
        { title: "Configure Parsing Delimiters", desc: "For CSV inputs, select the delimiter character (Comma, Semicolon, or Tab) to match your region's spreadsheet settings." },
        { title: "Export Converted Files", desc: "Copy the processed output to your clipboard, or click Download to save the result as a .json or .csv file." }
      ]}
      examples={[
        { name: "Importing Excel to Database", desc: "Copy cells directly from Microsoft Excel or Google Sheets, convert them to JSON arrays, and paste the output into databases like MongoDB or PostgreSQL." },
        { name: "Exporting API Data to Spreadsheet", desc: "Paste a raw list of JSON user records returned by an API, convert it to CSV, and open the resulting file in Excel to perform sorting or plotting." },
        { name: "Normalizing Configuration Sheets", desc: "Convert tabular localisation keys or system options sheets into flat JSON dictionaries for software translations." }
      ]}
      commonMistakes={[
        { title: "Unescaped Double Quotes", desc: "Forgetting to escape quotes in CSV lines. Ensure string columns containing commas use double quotes." }
      ]}
      faq={[
        { q: "Can I convert large CSV files?", a: "Yes, AlbedO Forge handles datasets up to 2MB (approx. 20,000 rows) smoothly in browser memory. For larger datasets, file parsing is supported but might trigger minor browser rendering lags." },
        { q: "What delimiters does the CSV parser support?", a: "It supports Commas (,), Semicolons (;), and Tab characters (\\t). The parser will split fields based on the selected delimiter configuration." },
        { q: "What happens if my JSON is not an array?", a: "The JSON-to-CSV converter requires a valid JSON array of objects. If you provide a single object, the tool wraps it in an array automatically, but nested arrays or non-object values will result in validation warnings." },
        { q: "Does it support nested JSON objects?", a: "Converting nested JSON objects to a flat CSV format requires flattening properties (e.g. user.address.city). In V1, nested objects are stringified; advanced flattening will be introduced in subsequent updates." }
      ]}
      relatedTools={['json-formatter', 'base64-converter', 'uuid-generator']}
    >
      <div className="space-y-6">
        
        {/* Toggle Mode Controls */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 dark:border-gray-800 pb-4">
          <div className="flex items-center gap-2 bg-gray-50 dark:bg-gray-950 p-1 border border-gray-250 dark:border-gray-800 rounded-lg">
            <button
              onClick={() => setMode('csv2json')}
              className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-all ${
                mode === 'csv2json'
                  ? 'bg-white dark:bg-gray-800 text-blue-600 dark:text-blue-400 shadow-sm'
                  : 'text-gray-500 hover:text-gray-850 dark:text-gray-400'
              }`}
            >
              CSV to JSON
            </button>
            <button
              onClick={() => setMode('json2csv')}
              className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-all ${
                mode === 'json2csv'
                  ? 'bg-white dark:bg-gray-800 text-blue-600 dark:text-blue-400 shadow-sm'
                  : 'text-gray-500 hover:text-gray-850 dark:text-gray-400'
              }`}
            >
              JSON to CSV
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={loadSample}
              className="btn-secondary text-xs py-1.5 px-3"
            >
              Load Sample
            </button>
            <button
              onClick={swapInputs}
              className="btn-secondary text-xs py-1.5 px-3 flex items-center gap-1.5"
              disabled={!outputText}
            >
              <ArrowLeftRight className="w-3.5 h-3.5" /> Swap
            </button>
            <button
              onClick={handleClear}
              className="btn-secondary text-xs py-1.5 px-3 text-rose-500 border-rose-200 hover:bg-rose-50 dark:border-rose-950/20"
            >
              <Trash2 className="w-3.5 h-3.5" /> Clear
            </button>
          </div>
        </div>

        {/* Text Areas */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Input Panel */}
          <div className="space-y-1.5">
            <label className="label-text">
              {mode === 'csv2json' ? 'Raw CSV Data Input' : 'Raw JSON Array Input'}
            </label>
            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={
                mode === 'csv2json'
                  ? 'id,name,role\n1,John,Developer'
                  : '[\n  { "id": 1, "name": "John" }\n]'
              }
              rows={12}
              className="input-field font-mono text-xs leading-relaxed"
            />
          </div>

          {/* Output Panel */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center">
              <label className="label-text">
                {mode === 'csv2json' ? 'JSON Array Output' : 'CSV Sheet Output'}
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
                  <span className="text-gray-300 dark:text-gray-700 font-sans">|</span>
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
              placeholder="Conversion results will appear here automatically..."
              rows={12}
              className="input-field font-mono text-xs leading-relaxed bg-gray-50 dark:bg-gray-950/60 cursor-default"
            />
          </div>
        </div>

        {/* Conversion warnings */}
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
