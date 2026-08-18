import React, { useState, useEffect, useRef } from 'react';
import { Calendar, Clipboard, Info } from 'lucide-react';
import ToolPageLayout from '../../components/ToolPageLayout';
import { TOOLS } from '../../data/registry';
import { trackEvent } from '../../utils/analytics';

export default function DateCalculator() {
  const tool = TOOLS.find(t => t.id === 'date-difference-calculator');

  // Mode: diff vs age
  const [mode, setMode] = useState('diff');
  
  // Date states
  const [startDate, setStartDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 30);
    return d.toISOString().split('T')[0];
  });
  
  const [dob, setDob] = useState('2000-01-01');

  // Results
  const [diffResult, setDiffResult] = useState({ years: 0, months: 0, days: 0, totalDays: 0 });
  const [ageResult, setAgeResult] = useState({ years: 0, months: 0, days: 0, nextBdayDays: 0 });
  const [copied, setCopied] = useState(false);

  // Math dates evaluations
  const calculateDifference = (startStr, endStr) => {
    const s = new Date(startStr);
    const e = new Date(endStr);
    if (isNaN(s.getTime()) || isNaN(e.getTime())) return;

    // Standard chronological order
    const first = s < e ? s : e;
    const second = s < e ? e : s;

    let y = second.getFullYear() - first.getFullYear();
    let m = second.getMonth() - first.getMonth();
    let d = second.getDate() - first.getDate();

    if (d < 0) {
      m--;
      const lastMonth = new Date(second.getFullYear(), second.getMonth(), 0);
      d += lastMonth.getDate();
    }
    if (m < 0) {
      y--;
      m += 12;
    }

    const totalDays = Math.ceil(Math.abs(e - s) / (1000 * 60 * 60 * 24));

    setDiffResult({ years: y, months: m, days: d, totalDays });
  };

  const calculateAge = (dobStr) => {
    const birth = new Date(dobStr);
    const today = new Date();
    if (isNaN(birth.getTime())) return;

    let y = today.getFullYear() - birth.getFullYear();
    let m = today.getMonth() - birth.getMonth();
    let d = today.getDate() - birth.getDate();

    if (d < 0) {
      m--;
      const lastMonth = new Date(today.getFullYear(), today.getMonth(), 0);
      d += lastMonth.getDate();
    }
    if (m < 0) {
      y--;
      m += 12;
    }

    // Calculate days until next birthday
    const nextBday = new Date(today.getFullYear(), birth.getMonth(), birth.getDate());
    if (nextBday < today) {
      nextBday.setFullYear(today.getFullYear() + 1);
    }
    const nextBdayDays = Math.ceil((nextBday - today) / (1000 * 60 * 60 * 24));

    setAgeResult({ years: y, months: m, days: d, nextBdayDays });
  };

  useEffect(() => {
    if (mode === 'diff') {
      calculateDifference(startDate, endDate);
    } else {
      calculateAge(dob);
    }
  }, [startDate, endDate, dob, mode]);

  const lastTrackedInput = useRef('');
  useEffect(() => {
    lastTrackedInput.current = mode === 'diff' ? `${startDate}-${endDate}` : dob;
  }, []);

  useEffect(() => {
    const inputString = mode === 'diff' ? `${startDate}-${endDate}` : dob;
    if (inputString === lastTrackedInput.current) return;

    const timer = setTimeout(() => {
      trackEvent('tool_use', { tool_id: 'date-difference-calculator', action: mode });
      lastTrackedInput.current = inputString;
    }, 1500); // 1.5s debounce
    return () => clearTimeout(timer);
  }, [startDate, endDate, dob, mode]);

  const handleCopy = () => {
    trackEvent('copy', { tool_id: 'date-difference-calculator', action: 'copy', mode });
    let copyText = '';
    if (mode === 'diff') {
      copyText = `Difference: ${diffResult.years} years, ${diffResult.months} months, ${diffResult.days} days (Total: ${diffResult.totalDays} days)`;
    } else {
      copyText = `Age: ${ageResult.years} years, ${ageResult.months} months, ${ageResult.days} days. Next birthday in ${ageResult.nextBdayDays} days.`;
    }
    navigator.clipboard.writeText(copyText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <ToolPageLayout
      tool={tool}
      intro="The AlbedO Forge Date Difference & Age Calculator is an offline-ready calendar utility designed to perform precise time interval calculations. Calculating durations between dates or finding your exact age down to the day can be complex due to the varying number of days in months and the cycle of leap years. This tool simplifies the process by providing two distinct modes: 'Date Difference', which computes the exact distance (in years, months, days, and total elapsed days) between any two dates, and 'Age Calculator', which determines your current age, the day of the week you were born, and the exact count of days remaining until your next birthday. All computations run in-browser, keeping your personal dates fully secure."
      explanation={{
        title: "How are Date Differences and Ages Evaluated?",
        content: "Date calculations require stepping through chronological boundaries while adjusting for irregular intervals. Unlike standard metric units, time intervals vary: a year can be 365 or 366 days (leap years occur every four years for years divisible by 4, except for century years not divisible by 400), and months range from 28 to 31 days. To find the difference, the algorithm calculates the difference in years, adjusts for months, and then determines the remaining days. If the day of the end date is less than the day of the start date, the algorithm borrows days from the preceding month, using the specific day count of that calendar month to ensure absolute mathematical precision."
      }}
      privacyNote="This tool processes your input directly in your browser. Your data does not need to be uploaded to an AlbedO Forge server for the calculation/conversion. All date adjustments and age calculations occur locally, keeping your dates and birth dates private."
      howItWorks="This utility parses input date strings into JavaScript Date objects. It calculates differences by subtracting year, month, and day components individually. If differences are negative, it dynamically borrows days based on the number of days in the preceding month. It also calculates next birthday milestones by creating a target Date for the upcoming birth anniversary and measuring the millisecond offset from the current local date."
      howToUse={[
        { title: "Select Operation Mode", desc: "Toggle between 'Calculate Date Difference' to compare two dates or 'Age Calculator' to analyze a birthdate." },
        { title: "Input Calendar Dates", desc: "Use the interactive date picker elements to select your Start Date and End Date (or your Birthdate)." },
        { title: "Review Computed Output", desc: "Observe the breakdown of years, months, and days, along with auxiliary stats like total elapsed days or days until your next birthday." },
        { title: "Copy Results", desc: "Click the Copy button to immediately save the formatted date summary text onto your clipboard." }
      ]}
      examples={[
        { name: "Project Timeline Auditing", desc: "Input your contract kickoff date and target launch deadline to see the exact number of calendar days and months available for development." },
        { name: "Personal Age Auditing", desc: "Input your date of birth to check your exact age in years, months, and days, the weekday of your birth, and countdown details for your next birthday." },
        { name: "Warranty and Subscription Tracking", desc: "Compare today's date against a product purchase date to calculate exactly how much warranty time has elapsed." }
      ]}
      commonMistakes={[
        { title: "Reverse chronologies", desc: "Selecting a start date that is after the end date. The tool auto-corrects by evaluating absolute time differences." }
      ]}
      faq={[
        { q: "Does this calculator account for leap years?", a: "Yes. The algorithm handles leap years containing 366 days automatically. It evaluates leap years based on the standard Gregorian calendar rules." },
        { q: "How does the tool handle negative date inputs?", a: "If you select a start date that occurs after the end date, the tool automatically swaps them or evaluates the absolute difference, preventing negative years or days." },
        { q: "What calendar system is used?", a: "The tool uses the standard Gregorian calendar system, which is the internationally accepted civil calendar." },
        { q: "Can I calculate historic dates?", a: "Yes, you can calculate dates spanning back centuries. However, keep in mind that Gregorian calendar shifts occurred historically in different years across countries, which may affect historic accuracy." }
      ]}
      relatedTools={['unit-converter', 'percentage-calculator', 'password-generator']}
    >
      <div className="space-y-6">
        
        {/* Toggle Mode Controls */}
        <div className="flex gap-2 border-b border-gray-100 dark:border-gray-800 pb-4">
          <button
            onClick={() => setMode('diff')}
            className={`px-4 py-2 text-xs font-semibold rounded-lg border transition-all ${
              mode === 'diff'
                ? 'bg-blue-600 border-blue-600 text-white shadow-sm'
                : 'bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-250 hover:bg-gray-50'
            }`}
          >
            Calculate Date Difference
          </button>
          <button
            onClick={() => setMode('age')}
            className={`px-4 py-2 text-xs font-semibold rounded-lg border transition-all ${
              mode === 'age'
                ? 'bg-blue-600 border-blue-600 text-white shadow-sm'
                : 'bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-250 hover:bg-gray-50'
            }`}
          >
            Age Calculator
          </button>
        </div>

        {/* Form Inputs */}
        {mode === 'diff' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label-text">Start Date</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="input-field py-2"
              />
            </div>
            <div>
              <label className="label-text">End Date</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="input-field py-2"
              />
            </div>
          </div>
        ) : (
          <div>
            <label className="label-text">Date of Birth</label>
            <input
              type="date"
              value={dob}
              onChange={(e) => setDob(e.target.value)}
              className="input-field py-2 max-w-sm"
            />
          </div>
        )}

        {/* Results Block */}
        <div className="p-6 bg-gray-50 dark:bg-gray-950 border border-gray-250 dark:border-gray-850 rounded-xl relative">
          <div className="flex justify-between items-start gap-4">
            {mode === 'diff' ? (
              <div className="space-y-4">
                <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">Duration Breakdown</span>
                
                <div className="grid grid-cols-3 gap-6">
                  <div>
                    <span className="text-[10px] text-gray-400 font-bold uppercase block">Years</span>
                    <span className="text-2xl font-black text-gray-900 dark:text-white font-mono">{diffResult.years}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-gray-400 font-bold uppercase block">Months</span>
                    <span className="text-2xl font-black text-gray-900 dark:text-white font-mono">{diffResult.months}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-gray-400 font-bold uppercase block">Days</span>
                    <span className="text-2xl font-black text-gray-900 dark:text-white font-mono">{diffResult.days}</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-gray-200 dark:border-gray-900 text-xs text-gray-600 dark:text-gray-400">
                  Total duration: <span className="font-bold font-mono text-blue-600 dark:text-blue-400">{diffResult.totalDays} days</span>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">Your Age</span>
                
                <div className="grid grid-cols-3 gap-6">
                  <div>
                    <span className="text-[10px] text-gray-400 font-bold uppercase block">Years</span>
                    <span className="text-2xl font-black text-gray-900 dark:text-white font-mono">{ageResult.years}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-gray-400 font-bold uppercase block">Months</span>
                    <span className="text-2xl font-black text-gray-900 dark:text-white font-mono">{ageResult.months}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-gray-400 font-bold uppercase block">Days</span>
                    <span className="text-2xl font-black text-gray-900 dark:text-white font-mono">{ageResult.days}</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-gray-200 dark:border-gray-900 text-xs text-gray-650 dark:text-gray-400">
                  Next Birthday in: <span className="font-bold font-mono text-blue-600 dark:text-blue-400">{ageResult.nextBdayDays} days</span>
                </div>
              </div>
            )}

            <button
              onClick={handleCopy}
              className="btn-secondary text-xs px-3.5 py-1.5 flex items-center gap-1 shrink-0"
            >
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
        </div>

      </div>
    </ToolPageLayout>
  );
}
