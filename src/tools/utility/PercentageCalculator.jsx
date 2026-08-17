import React, { useState, useEffect } from 'react';
import { Percent, Clipboard } from 'lucide-react';
import ToolPageLayout from '../../components/ToolPageLayout';
import { TOOLS } from '../../data/registry';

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

  const handleCopy = (text, idx) => {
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
      privacyNote="Percentages are calculated locally in your browser memory thread."
      howItWorks="We execute basic algebraic ratio operations. For percentage increases, the difference is divided by the starting baseline value and scaled by 100."
      howToUse={[
        { title: "Choose Calculator", desc: "Select which math formula matches your question." },
        { title: "Input values", desc: "Enter your variables. Result values compile automatically." },
        { title: "Copy outputs", desc: "Use the Clipboard icon to copy target numbers." }
      ]}
      examples={[
        { name: "Sales Tax calculation", desc: "Input 8% as X and $50 as Y to find the sales tax amount." },
        { name: "Discount percentages", desc: "If a coat drops from $120 to $90, input 120 as starting and 90 as final to verify it represents a 25% discount." }
      ]}
      commonMistakes={[
        { title: "Zero bases", desc: "Using 0 as the starting denominator value. Dividing by zero is undefined, yielding error outputs." }
      ]}
      faq={[
        { q: "What decimals rounding rules exist?", a: "Results display up to 4 decimal places, stripping trailing zeros for clean outputs." }
      ]}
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
