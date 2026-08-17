import React, { useState, useEffect } from 'react';
import { Scale, Clipboard, ArrowLeftRight } from 'lucide-react';
import ToolPageLayout from '../../components/ToolPageLayout';
import { TOOLS } from '../../data/registry';

const CATEGORIES = {
  length: {
    name: 'Length',
    units: {
      m: { name: 'Meters (m)', factor: 1 },
      km: { name: 'Kilometers (km)', factor: 1000 },
      cm: { name: 'Centimeters (cm)', factor: 0.01 },
      mm: { name: 'Millimeters (mm)', factor: 0.001 },
      mi: { name: 'Miles (mi)', factor: 1609.344 },
      yd: { name: 'Yards (yd)', factor: 0.9144 },
      ft: { name: 'Feet (ft)', factor: 0.3048 },
      in: { name: 'Inches (in)', factor: 0.0254 }
    }
  },
  weight: {
    name: 'Weight / Mass',
    units: {
      kg: { name: 'Kilograms (kg)', factor: 1 },
      g: { name: 'Grams (g)', factor: 0.001 },
      mg: { name: 'Milligrams (mg)', factor: 0.000001 },
      lb: { name: 'Pounds (lb)', factor: 0.45359237 },
      oz: { name: 'Ounces (oz)', factor: 0.028349523 }
    }
  },
  data: {
    name: 'Data Storage',
    units: {
      B: { name: 'Bytes (B)', factor: 1 },
      KB: { name: 'Kilobytes (KB)', factor: 1024 },
      MB: { name: 'Megabytes (MB)', factor: 1024 * 1024 },
      GB: { name: 'Gigabytes (GB)', factor: 1024 * 1024 * 1024 },
      TB: { name: 'Terabytes (TB)', factor: 1024 * 1024 * 1024 * 1024 }
    }
  },
  temp: {
    name: 'Temperature',
    units: {
      C: { name: 'Celsius (°C)' },
      F: { name: 'Fahrenheit (°F)' },
      K: { name: 'Kelvin (K)' }
    }
  }
};

export default function UnitConverter() {
  const tool = TOOLS.find(t => t.id === 'unit-converter');

  // Converter States
  const [activeCat, setActiveCat] = useState('length');
  const [inputValue, setInputValue] = useState(1);
  const [fromUnit, setFromUnit] = useState('m');
  const [toUnit, setToUnit] = useState('km');
  const [result, setResult] = useState(0);
  const [copied, setCopied] = useState(false);

  // Keep a table of all conversion rates for reference
  const [allConversions, setAllConversions] = useState([]);

  // Reset defaults when category changes
  useEffect(() => {
    const keys = Object.keys(CATEGORIES[activeCat].units);
    setFromUnit(keys[0]);
    setToUnit(keys[1] || keys[0]);
  }, [activeCat]);

  // Compute conversions
  const runConversion = () => {
    const num = parseFloat(inputValue);
    if (isNaN(num)) {
      setResult(0);
      setAllConversions([]);
      return;
    }

    const cat = CATEGORIES[activeCat];

    // Handle Temperature differently since it uses offsets, not linear factors
    if (activeCat === 'temp') {
      let tempInC = num;
      if (fromUnit === 'F') tempInC = (num - 32) * (5 / 9);
      if (fromUnit === 'K') tempInC = num - 273.15;

      let converted = tempInC;
      if (toUnit === 'F') converted = tempInC * (9 / 5) + 32;
      if (toUnit === 'K') converted = tempInC + 273.15;

      setResult(converted.toFixed(4).replace(/\.?0+$/, '')); // clean trailing zeros

      // Build all conversions table
      const list = Object.keys(cat.units).map(unitKey => {
        let val = tempInC;
        if (unitKey === 'F') val = tempInC * (9 / 5) + 32;
        if (unitKey === 'K') val = tempInC + 273.15;
        return {
          unit: cat.units[unitKey].name,
          value: val.toFixed(4).replace(/\.?0+$/, '')
        };
      });
      setAllConversions(list);
    } else {
      // Linear Factor math (Length, Weight, Data)
      const factorFrom = cat.units[fromUnit].factor;
      const factorTo = cat.units[toUnit].factor;

      // Base value (e.g. converted to meters, kilograms, or bytes)
      const baseValue = num * factorFrom;
      const converted = baseValue / factorTo;

      setResult(converted.toLocaleString(undefined, { maximumFractionDigits: 6 }));

      // Build all conversions table
      const list = Object.keys(cat.units).map(unitKey => {
        const factor = cat.units[unitKey].factor;
        const val = baseValue / factor;
        return {
          unit: cat.units[unitKey].name,
          value: val.toLocaleString(undefined, { maximumFractionDigits: 6 })
        };
      });
      setAllConversions(list);
    }
  };

  useEffect(() => {
    runConversion();
  }, [inputValue, fromUnit, toUnit, activeCat]);

  const handleCopy = () => {
    navigator.clipboard.writeText(result.toString());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSwap = () => {
    const temp = fromUnit;
    setFromUnit(toUnit);
    setToUnit(temp);
  };

  return (
    <ToolPageLayout
      tool={tool}
      privacyNote="Conversions are computed locally in client-side math routines in real-time."
      howItWorks="We load metric standard baseline factors. For non-linear categories (like temperature), offset equations (C * 9/5 + 32) run to calculate final values."
      howToUse={[
        { title: "Choose Category", desc: "Select Length, Weight, Temperature, or Data Storage tabs at the top." },
        { title: "Input values", desc: "Enter your starting number, select your source unit, and your destination unit." },
        { title: "Read Conversion Table", desc: "Inspect the results grid below to see your value converted to all other units simultaneously." }
      ]}
      examples={[
        { name: "Converting bytes to GB", desc: "Choose Data Storage, input 5000000 Bytes to quickly check how many Megabytes or Gigabytes it contains." }
      ]}
      commonMistakes={[
        { title: "Incorrect factor standards", desc: "Mixing binary bits (1024 bytes/KB) and decimal formats (1000 bytes/KB). Our calculator maps to standard binary factor bounds (1024) for Data Storage." }
      ]}
      faq={[
        { q: "Do you support metric to imperial?", a: "Yes. Our length and weight tools seamlessly convert metric units (like meters and kilograms) to imperial units (like miles and pounds)." }
      ]}
    >
      <div className="space-y-6">
        
        {/* Tabs Bar */}
        <div className="border-b border-gray-200 dark:border-gray-800">
          <div className="flex flex-wrap -mb-px">
            {Object.keys(CATEGORIES).map((catKey) => (
              <button
                key={catKey}
                onClick={() => setActiveCat(catKey)}
                className={`mr-2 px-4 py-2.5 text-xs font-semibold border-b-2 transition-all duration-150 ${
                  activeCat === catKey
                    ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                    : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
                }`}
              >
                {CATEGORIES[catKey].name}
              </button>
            ))}
          </div>
        </div>

        {/* Live Input and selectors */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
          {/* Input Value */}
          <div className="md:col-span-2">
            <label className="label-text font-semibold">Value to Convert</label>
            <input
              type="number"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              className="input-field"
              placeholder="e.g. 1"
            />
          </div>

          {/* From Unit */}
          <div>
            <label className="label-text">From</label>
            <select
              value={fromUnit}
              onChange={(e) => setFromUnit(e.target.value)}
              className="input-field text-xs py-2"
            >
              {Object.keys(CATEGORIES[activeCat].units).map((unitKey) => (
                <option key={unitKey} value={unitKey}>
                  {CATEGORIES[activeCat].units[unitKey].name}
                </option>
              ))}
            </select>
          </div>

          {/* Swap Button */}
          <div className="flex justify-center pb-1">
            <button
              onClick={handleSwap}
              className="p-2.5 rounded-lg border border-gray-300 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 transition-all shrink-0"
              title="Swap units"
            >
              <ArrowLeftRight className="w-4 h-4" />
            </button>
          </div>

          {/* To Unit */}
          <div>
            <label className="label-text">To</label>
            <select
              value={toUnit}
              onChange={(e) => setToUnit(e.target.value)}
              className="input-field text-xs py-2"
            >
              {Object.keys(CATEGORIES[activeCat].units).map((unitKey) => (
                <option key={unitKey} value={unitKey}>
                  {CATEGORIES[activeCat].units[unitKey].name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Result Area */}
        <div className="p-5 bg-blue-50/40 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900/30 rounded-xl flex items-center justify-between gap-4">
          <div>
            <span className="text-[10px] uppercase font-bold text-gray-400 dark:text-gray-500 block">Conversion Result</span>
            <p className="text-xl md:text-2xl font-black text-gray-900 dark:text-white mt-1">
              {inputValue || '0'} {fromUnit} = <span className="text-blue-600 dark:text-blue-400 font-mono">{result}</span> {toUnit}
            </p>
          </div>
          <button
            onClick={handleCopy}
            className="btn-primary text-xs py-2 px-3 flex items-center gap-1"
            disabled={!result}
          >
            <Clipboard className="w-3.5 h-3.5" />
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>

        {/* Full Grid Conversions mapping */}
        {allConversions.length > 0 && (
          <div className="space-y-3 pt-4 border-t border-gray-100 dark:border-gray-850">
            <h3 className="font-bold text-xs text-gray-900 dark:text-white font-mono uppercase tracking-wider">
              Converted to All Units
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {allConversions.map((conv) => (
                <div key={conv.unit} className="p-3 bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-850 rounded-lg flex justify-between items-center text-xs">
                  <span className="text-gray-550 dark:text-gray-450 font-medium">{conv.unit}</span>
                  <span className="font-mono font-bold text-gray-850 dark:text-gray-200 truncate pl-2 max-w-[60%]">{conv.value}</span>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </ToolPageLayout>
  );
}
