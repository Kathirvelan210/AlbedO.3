import React, { useState, useEffect, useRef } from 'react';
import { Percent, Clipboard } from 'lucide-react';
import ToolPageLayout from '../../components/ToolPageLayout';
import { TOOLS } from '../../data/registry';
import { trackEvent } from '../../utils/analytics';

export default function PercentageCalculator() {
  const tool = TOOLS.find(t => t.id === 'percentage-calculator');

  // Calculator 1: X% of Y
  const [c1X, setC1X] = useState(15);
  const [c1Y, setC1Y] = useState(200);
  const [c1Res, setC1Res] = useState(0);
  const [c1Copied, setC1Copied] = useState(false);

  // Calculator 2: X is what % of Y
  const [c2X, setC2X] = useState(30);
  const [c2Y, setC2Y] = useState(150);
  const [c2Res, setC2Res] = useState(0);
  const [c2Copied, setC2Copied] = useState(false);

  // Calculator 3: % Increase/Decrease from X to Y
  const [c3X, setC3X] = useState(100);
  const [c3Y, setC3Y] = useState(150);
  const [c3Res, setC3Res] = useState({ value: 0, dir: 'increase' });
  const [c3Copied, setC3Copied] = useState(false);

  useEffect(() => {
    // 1. Calculate X% of Y
    const x1 = parseFloat(c1X);
    const y1 = parseFloat(c1Y);
    if (!isNaN(x1) && !isNaN(y1)) {
      setC1Res(((x1 / 100) * y1).toFixed(4).replace(/\.?0+$/, ''));
    } else {
      setC1Res(0);
    }
  }, [c1X, c1Y]);

  useEffect(() => {
    // 2. Calculate X is what % of Y
    const x2 = parseFloat(c2X);
    const y2 = parseFloat(c2Y);
    if (!isNaN(x2) && !isNaN(y2) && y2 !== 0) {
      setC2Res(((x2 / y2) * 100).toFixed(4).replace(/\.?0+$/, ''));
    } else {
      setC2Res(0);
    }
  }, [c2X, c2Y]);

  useEffect(() => {
    // 3. Calculate % Increase/Decrease
    const x3 = parseFloat(c3X);
    const y3 = parseFloat(c3Y);
    if (!isNaN(x3) && !isNaN(y3) && x3 !== 0) {
      const diff = y3 - x3;
      const pct = ((diff / x3) * 100).toFixed(4).replace(/\.?0+$/, '');
      setC3Res({
        value: Math.abs(pct),
        dir: diff >= 0 ? 'increase' : 'decrease'
      });
    } else {
      setC3Res({ value: 0, dir: 'increase' });
    }
  }, [c3X, c3Y]);

  const lastTrackedC1 = useRef('');
  const lastTrackedC2 = useRef('');
  const lastTrackedC3 = useRef('');

  useEffect(() => {
    lastTrackedC1.current = `${c1X}-${c1Y}`;
    lastTrackedC2.current = `${c2X}-${c2Y}`;
    lastTrackedC3.current = `${c3X}-${c3Y}`;
  }, []);

  useEffect(() => {
    if (!c1Res) return;
    const inputC1 = `${c1X}-${c1Y}`;
    if (inputC1 === lastTrackedC1.current) return;

    const timer = setTimeout(() => {
      trackEvent('tool_use', { tool_id: 'percentage-calculator', action: 'calculate_percentage_of_value' });
      lastTrackedC1.current = inputC1;
    }, 1500); // 1.5s debounce
    return () => clearTimeout(timer);
  }, [c1X, c1Y, c1Res]);

  useEffect(() => {
    if (!c2Res) return;
    const inputC2 = `${c2X}-${c2Y}`;
    if (inputC2 === lastTrackedC2.current) return;

    const timer = setTimeout(() => {
      trackEvent('tool_use', { tool_id: 'percentage-calculator', action: 'calculate_value_percentage_of_total' });
      lastTrackedC2.current = inputC2;
    }, 1500); // 1.5s debounce
    return () => clearTimeout(timer);
  }, [c2X, c2Y, c2Res]);

  useEffect(() => {
    if (!c3Res.value) return;
    const inputC3 = `${c3X}-${c3Y}`;
    if (inputC3 === lastTrackedC3.current) return;

    const timer = setTimeout(() => {
      trackEvent('tool_use', { tool_id: 'percentage-calculator', action: 'calculate_percentage_change' });
      lastTrackedC3.current = inputC3;
    }, 1500); // 1.5s debounce
    return () => clearTimeout(timer);
  }, [c3X, c3Y, c3Res]);

  const handleCopy = (text, idx) => {
    trackEvent('copy', { tool_id: 'percentage-calculator', action: 'copy', calculator_index: idx });
    navigator.clipboard.writeText(text);
    if (idx === 1) {
      setC1Copied(true);
      setTimeout(() => setC1Copied(false), 2000);
    } else if (idx === 2) {
      setC2Copied(true);
      setTimeout(() => setC2Copied(false), 2000);
    } else {
      setC3Copied(true);
      setTimeout(() => setC3Copied(false), 2000);
    }
  };

  return (
    <ToolPageLayout
      tool={tool}
      intro="The AlbedO Forge Percentage Calculator is a versatile, offline-ready mathematical utility designed to solve common percentage calculations instantly. Percentages are utilized daily in business bookkeeping, sales tax evaluation, shopping discount comparison, financial investment analysis, and academic statistics. Rather than forcing you to remember distinct algebraic formulas, this tool provides three user-friendly sub-calculators: finding the percentage of a value (e.g. what is 15% of 80?), determining the ratio percentage between two numbers (e.g. what percent is 24 of 96?), and calculating the percentage of increase or decrease (e.g. calculating price drops or stock growth). All calculations occur inside your browser instantly."
      explanation={{
        title: "Understanding Percentage Calculations and Formulas",
        content: "The term percentage originates from the Latin 'per centum', meaning 'by the hundred'. It represents a fraction or ratio relative to a whole of 100. The three formulas used by our sub-calculators are:\n1. Simple Percentage: Value = (X / 100) * Y. This calculates a specific portion of a total.\n2. Percentage Ratio: Percentage = (X / Y) * 100. This calculates what portion of a whole a single value represents.\n3. Percentage Increase/Decrease: Change = ((Final - Initial) / Initial) * 100. If the output is positive, it represents an increase; if negative, it represents a decrease."
      }}
      privacyNote="This tool processes your input directly in your browser. Your data does not need to be uploaded to an AlbedO Forge server for the calculation/conversion. All mathematical operations run locally, ensuring full privacy."
      howItWorks="The calculator runs basic algebraic formulas. For simple percentage, it divides the percent by 100 and multiplies by the total. For ratios, it divides the numerator by the denominator and multiplies by 100. For growth/decay, it computes the absolute difference, divides by the initial number, and multiplies by 100, checking for division by zero."
      howToUse={[
        { title: "Select a Formula", desc: "Choose from the three sub-calculator boxes depending on the type of percentage problem you want to solve." },
        { title: "Enter Your Values", desc: "Input your numbers into the specified fields (X and Y). The results will compute in real-time as you type." },
        { title: "Copy Results", desc: "Click the clipboard icon next to the result field to copy the calculated output directly to your clipboard." }
      ]}
      examples={[
        { name: "Calculating Sales Tax or Tips", desc: "To calculate a 15% tip on a $60 bill, input 15 as X and 60 as Y in the first sub-calculator to find the result ($9.00)." },
        { name: "Calculating Store Discounts", desc: "If a $120 item drops to $90, input 120 as the initial value and 90 as the final value in the third sub-calculator to see that it represents a 25% decrease (discount)." },
        { name: "Academic Grade Performance", desc: "To find your score percentage if you got 45 marks out of 60, input 45 as X and 60 as Y in the second sub-calculator to calculate a 75% score." }
      ]}
      commonMistakes={[
        { title: "Zero bases", desc: "Using 0 as the starting denominator value. Dividing by zero is undefined, yielding error outputs." }
      ]}
      faq={[
        { q: "What happens if I divide by zero?", a: "If you input 0 as the starting denominator value, the result is mathematically undefined. The calculator will display '0' or prevent calculations to avoid errors." },
        { q: "How many decimal places are displayed?", a: "The results are calculated using standard float precision and formatted up to 4 decimal places. Trailing decimal zeros are stripped to keep numbers clean." },
        { q: "Does this calculator save my entries?", a: "No. The values are held purely in React component state. Refreshing the browser tab resets the input fields to blank." },
        { q: "Can I input negative numbers?", a: "Yes. The calculator supports negative numbers, which is useful for evaluating negative percentage growth or loss metrics in financial contexts." }
      ]}
      relatedTools={['unit-converter', 'date-difference-calculator', 'password-generator']}
    >
      <div className="space-y-6">
        
        {/* Calc 1: X% of Y */}
        <div className="p-4 bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-850 rounded-xl space-y-3">
          <h3 className="font-bold text-xs text-gray-900 dark:text-white font-mono uppercase tracking-wider">
            1. What is X% of Y?
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
            <div>
              <label className="label-text">Percentage (X)</label>
              <input
                type="number"
                value={c1X}
                onChange={(e) => setC1X(e.target.value)}
                className="input-field py-1.5 text-xs text-center"
              />
            </div>
            <div>
              <label className="label-text">Value (Y)</label>
              <input
                type="number"
                value={c1Y}
                onChange={(e) => setC1Y(e.target.value)}
                className="input-field py-1.5 text-xs text-center"
              />
            </div>
            <div className="md:col-span-2 flex items-center justify-between bg-white dark:bg-gray-900 border border-gray-250 dark:border-gray-800 rounded-lg p-2 h-10">
              <span className="text-xs text-gray-500 font-semibold pl-2">Result: <span className="font-mono font-bold text-blue-600 dark:text-blue-400 text-sm ml-1">{c1Res}</span></span>
              <button
                onClick={() => handleCopy(c1Res, 1)}
                className="text-xs text-blue-650 hover:text-blue-700 dark:text-blue-400 font-semibold flex items-center gap-1 bg-transparent"
                disabled={!c1Res}
              >
                <Clipboard className="w-3.5 h-3.5" /> {c1Copied ? 'Copied' : 'Copy'}
              </button>
            </div>
          </div>
        </div>

        {/* Calc 2: X is what % of Y */}
        <div className="p-4 bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-850 rounded-xl space-y-3">
          <h3 className="font-bold text-xs text-gray-900 dark:text-white font-mono uppercase tracking-wider">
            2. X is what percent of Y?
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
            <div>
              <label className="label-text">Value (X)</label>
              <input
                type="number"
                value={c2X}
                onChange={(e) => setC2X(e.target.value)}
                className="input-field py-1.5 text-xs text-center"
              />
            </div>
            <div>
              <label className="label-text">Base Value (Y)</label>
              <input
                type="number"
                value={c2Y}
                onChange={(e) => setC2Y(e.target.value)}
                className="input-field py-1.5 text-xs text-center"
              />
            </div>
            <div className="md:col-span-2 flex items-center justify-between bg-white dark:bg-gray-900 border border-gray-250 dark:border-gray-800 rounded-lg p-2 h-10">
              <span className="text-xs text-gray-500 font-semibold pl-2">Result: <span className="font-mono font-bold text-blue-600 dark:text-blue-400 text-sm ml-1">{c2Res}%</span></span>
              <button
                onClick={() => handleCopy(`${c2Res}%`, 2)}
                className="text-xs text-blue-650 hover:text-blue-700 dark:text-blue-400 font-semibold flex items-center gap-1 bg-transparent"
                disabled={!c2Res}
              >
                <Clipboard className="w-3.5 h-3.5" /> {c2Copied ? 'Copied' : 'Copy'}
              </button>
            </div>
          </div>
        </div>

        {/* Calc 3: % Increase/Decrease */}
        <div className="p-4 bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-850 rounded-xl space-y-3">
          <h3 className="font-bold text-xs text-gray-900 dark:text-white font-mono uppercase tracking-wider">
            3. Percentage increase or decrease from X to Y?
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
            <div>
              <label className="label-text">Start Value (X)</label>
              <input
                type="number"
                value={c3X}
                onChange={(e) => setC3X(e.target.value)}
                className="input-field py-1.5 text-xs text-center"
              />
            </div>
            <div>
              <label className="label-text">Final Value (Y)</label>
              <input
                type="number"
                value={c3Y}
                onChange={(e) => setC3Y(e.target.value)}
                className="input-field py-1.5 text-xs text-center"
              />
            </div>
            <div className="md:col-span-2 flex items-center justify-between bg-white dark:bg-gray-900 border border-gray-250 dark:border-gray-800 rounded-lg p-2 h-10">
              <span className="text-xs text-gray-500 font-semibold pl-2">
                Result: <span className="font-mono font-bold text-blue-600 dark:text-blue-400 text-sm ml-1">{c3Res.value}%</span>
                <span className={`text-[10px] font-extrabold uppercase ml-2 px-1.5 py-0.5 rounded ${
                  c3Res.dir === 'increase'
                    ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-455'
                    : 'bg-rose-50 text-rose-600 dark:bg-rose-950/20 dark:text-rose-455'
                }`}>{c3Res.dir}</span>
              </span>
              <button
                onClick={() => handleCopy(`${c3Res.value}% ${c3Res.dir}`, 3)}
                className="text-xs text-blue-650 hover:text-blue-700 dark:text-blue-400 font-semibold flex items-center gap-1 bg-transparent"
                disabled={!c3Res.value}
              >
                <Clipboard className="w-3.5 h-3.5" /> {c3Copied ? 'Copied' : 'Copy'}
              </button>
            </div>
          </div>
        </div>

      </div>
    </ToolPageLayout>
  );
}
