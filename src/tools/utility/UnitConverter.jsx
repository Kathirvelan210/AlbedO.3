import React, { useState, useEffect, useRef } from 'react';
import { Scale, Clipboard, ArrowLeftRight } from 'lucide-react';
import ToolPageLayout from '../../components/ToolPageLayout';
import { TOOLS } from '../../data/registry';
import { trackEvent } from '../../utils/analytics';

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

  const lastTrackedInput = useRef('');
  useEffect(() => {
    lastTrackedInput.current = `${inputValue}-${fromUnit}-${toUnit}-${activeCat}`;
  }, []);

  useEffect(() => {
    if (!result) return;
    const inputString = `${inputValue}-${fromUnit}-${toUnit}-${activeCat}`;
    if (inputString === lastTrackedInput.current) return;

    const timer = setTimeout(() => {
      trackEvent('tool_use', { tool_id: 'unit-converter', action: 'convert', category: activeCat });
      lastTrackedInput.current = inputString;
    }, 1500); // 1.5s debounce
    return () => clearTimeout(timer);
  }, [inputValue, fromUnit, toUnit, activeCat, result]);

  const handleCopy = () => {
    trackEvent('copy', { tool_id: 'unit-converter', action: 'copy' });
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
      intro="The AlbedO Forge Unit Converter is a comprehensive and offline-ready measurement conversion utility. Converting between imperial and metric systems is a frequent necessity across web design, data engineering, logistics, and scientific calculations. This tool is built to handle multiple key categories of measurements including Length, Weight, Temperature, Area, and Data Storage. By simply typing in a value and choosing your source and target units, you can instantly see the converted result, alongside a reference grid showing how that value translates across all other units in that category simultaneously. Since it operates entirely locally on your processor, it provides instant results without network delays."
      explanation={{
        title: "Understanding Measurement Systems and Unit Conversions",
        content: "Global measurements are divided into two main systems: the Metric System (SI), used by most of the world (meters, kilograms, Celsius), and the Imperial System, used primarily in the United States (inches, pounds, Fahrenheit). Unit conversions are calculated using multiplication or division by fixed conversion factors (such as multiplying inches by 2.54 to get centimeters). However, some conversions are non-linear, like Temperature, which requires offsets to align different scaling points (Celsius and Fahrenheit). In digital spaces, Data Storage conversions are calculated using binary scales (factors of 1024) rather than decimal scales (factors of 1000) because computer systems measure memory units in powers of two."
      }}
      privacyNote="This tool processes your input directly in your browser. Your data does not need to be uploaded to an AlbedO Forge server for the calculation/conversion. All mathematical unit conversions are processed locally, ensuring full privacy."
      howItWorks="This tool works by defining base units for each category (e.g. meters for Length, grams for Weight). The tool multiplies the input value by the source unit's scale factor to convert it to the base unit, and then divides it by the target unit's scale factor. For Temperature, it applies standard algebraic equations: (C * 9/5) + 32 for Celsius to Fahrenheit, and adds/subtracts offsets of 273.15 for Kelvin."
      howToUse={[
        { title: "Select a Category", desc: "Choose the target category at the top tabs: Length, Weight, Temperature, Area, or Data Storage." },
        { title: "Input the Value", desc: "Enter the number you want to convert in the 'Value to Convert' field." },
        { title: "Choose Units", desc: "Select your starting 'From' unit and your target 'To' unit from the dropdown lists." },
        { title: "Read Results", desc: "Observe the computed result in the primary box, and check the grid below to see the value converted to all other units simultaneously." }
      ]}
      examples={[
        { name: "Digital Assets Sizing", desc: "Convert massive file sizes in Bytes or Kilobytes to Gigabytes (GB) to configure upload limitations on web forms." },
        { name: "Global E-commerce Logistics", desc: "Convert product weights from Kilograms (kg) to Pounds (lbs) to fill out international shipping declarations." },
        { name: "Software Environment Configs", desc: "Convert local temperature values between Celsius and Fahrenheit to verify heating and ventilation system test scripts." },
        { name: "Layout Construction Dimensions", desc: "Translate inches and feet to centimeters and meters to align physical materials with digital models." }
      ]}
      commonMistakes={[
        { title: "Incorrect factor standards", desc: "Mixing binary bits (1024 bytes/KB) and decimal formats (1000 bytes/KB). Our calculator maps to standard binary factor bounds (1024) for Data Storage." }
      ]}
      faq={[
        { q: "Why is 1 Kilobyte equal to 1024 Bytes in the calculator?", a: "Computers use binary logic, where storage is measured in powers of 2. Therefore, 1 KB is 2^10 (1024) Bytes. While some marketing standards use a factor of 1000, software systems and AlbedO Forge use the binary standard of 1024." },
        { q: "How do I swap the 'From' and 'To' units quickly?", a: "Click the circular swap arrows button located between the 'From' and 'To' dropdown selectors to immediately reverse the conversion path." },
        { q: "Does this tool work offline?", a: "Yes. Once the AlbedO Forge page is loaded, the entire unit conversion database and math logic run fully in your browser local memory, allowing you to use it without an internet connection." },
        { q: "Are temperature conversions linear?", a: "No, temperature systems do not start at the same zero point. For example, 0 degrees Celsius is 32 degrees Fahrenheit. Therefore, temperature conversions require offset equations rather than simple multiplication factors." }
      ]}
      relatedTools={['password-generator', 'date-difference-calculator', 'percentage-calculator']}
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
