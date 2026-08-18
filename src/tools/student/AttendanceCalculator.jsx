import React, { useState, useEffect, useRef } from 'react';
import { CalendarDays, AlertCircle, CheckCircle2, Info, RefreshCw } from 'lucide-react';
import ToolPageLayout from '../../components/ToolPageLayout';
import { TOOLS } from '../../data/registry';
import { trackEvent } from '../../utils/analytics';

export default function AttendanceCalculator() {
  const tool = TOOLS.find(t => t.id === 'attendance-calculator');

  // Input states
  const [conducted, setConducted] = useState(40);
  const [attended, setAttended] = useState(32);
  const [target, setTarget] = useState(75);

  // Result states
  const [currentPct, setCurrentPct] = useState(0);
  const [status, setStatus] = useState(null); // 'on-track', 'shortage'
  const [count, setCount] = useState(0); // number of classes to skip/attend
  const [nextPct, setNextPct] = useState(0); // projected percentage
  const [errorMsg, setErrorMsg] = useState('');

  const calculateAttendance = () => {
    setErrorMsg('');
    setStatus(null);
    setCount(0);
    setNextPct(0);

    const condVal = parseInt(conducted, 10);
    const attVal = parseInt(attended, 10);
    const tgtVal = parseFloat(target);

    if (isNaN(condVal) || isNaN(attVal) || isNaN(tgtVal)) {
      setCurrentPct(0);
      return;
    }

    if (condVal < 0 || attVal < 0 || tgtVal < 0) {
      setErrorMsg('Inputs cannot be negative.');
      setCurrentPct(0);
      return;
    }

    if (attVal > condVal) {
      setErrorMsg('Attended classes cannot exceed conducted classes.');
      setCurrentPct(0);
      return;
    }

    if (tgtVal > 100) {
      setErrorMsg('Target attendance cannot exceed 100%.');
      setCurrentPct(0);
      return;
    }

    if (condVal === 0) {
      setCurrentPct(0);
      return;
    }

    const current = (attVal / condVal) * 100;
    setCurrentPct(current.toFixed(1));

    if (current >= tgtVal) {
      setStatus('on-track');
      // Calculate classes we can skip:
      // (attended) / (conducted + skip) >= target / 100
      // attended >= (target/100) * (conducted + skip)
      // attended * 100 / target >= conducted + skip
      // skip <= (attended * 100 / target) - conducted
      let skipCount = 0;
      let tempConducted = condVal;
      
      while (true) {
        const nextConducted = tempConducted + 1;
        const projectedPct = (attVal / nextConducted) * 100;
        if (projectedPct >= tgtVal) {
          skipCount++;
          tempConducted = nextConducted;
        } else {
          break;
        }
      }

      setCount(skipCount);
      const projected = (attVal / (condVal + skipCount)) * 100;
      setNextPct(projected.toFixed(1));

    } else {
      setStatus('shortage');
      // Calculate consecutive classes we must attend:
      // (attended + attendCount) / (conducted + attendCount) >= target / 100
      // 100 * attended + 100 * attendCount >= target * conducted + target * attendCount
      // (100 - target) * attendCount >= target * conducted - 100 * attended
      // attendCount >= (target * conducted - 100 * attended) / (100 - target)
      
      if (tgtVal === 100) {
        setErrorMsg('To reach 100% attendance, you can never skip. It requires infinite classes if you already bunked.');
        return;
      }

      let attendCount = 0;
      let tempAttended = attVal;
      let tempConducted = condVal;

      while (true) {
        const currentPct = (tempAttended / tempConducted) * 100;
        if (currentPct < tgtVal) {
          attendCount++;
          tempAttended++;
          tempConducted++;
        } else {
          break;
        }
      }

      setCount(attendCount);
      const projected = ((attVal + attendCount) / (condVal + attendCount)) * 100;
      setNextPct(projected.toFixed(1));
    }
  };

  useEffect(() => {
    calculateAttendance();
  }, [conducted, attended, target]);

  const lastTrackedInput = useRef('');
  useEffect(() => {
    lastTrackedInput.current = `${conducted}-${attended}-${target}`;
  }, []);

  useEffect(() => {
    if (currentPct === 0 || errorMsg) return;
    const inputString = `${conducted}-${attended}-${target}`;
    if (inputString === lastTrackedInput.current) return;

    const timer = setTimeout(() => {
      trackEvent('tool_use', { tool_id: 'attendance-calculator', action: 'calculate' });
      lastTrackedInput.current = inputString;
    }, 1500); // 1.5s debounce
    return () => clearTimeout(timer);
  }, [conducted, attended, target, currentPct, errorMsg]);

  return (
    <ToolPageLayout
      tool={tool}
      intro="The AlbedO Forge Attendance & Class Skipper Calculator is a smart student companion designed to help you monitor your class attendance ratios and make informed choices. Whether you are aiming to meet a strict university threshold (typically 75% or 80%) or trying to figure out how many consecutive lectures you can safely bunk without falling short, this calculator provides immediate, mathematically precise answers. Simply input the total number of classes held so far, the number of classes you attended, and your target percentage goal. The tool will instantly display your current attendance standing, your skip buffer, or the exact number of consecutive classes you must attend to restore your status."
      explanation={{
        title: "How is Attendance Percentage Calculated?",
        content: "Attendance percentage is calculated by dividing the number of classes attended by the total number of classes conducted, then multiplying by 100. To find out if you can skip a class, the tool solves the inequality: (Attended) / (Conducted + x) >= Target. Here, 'x' represents the number of future classes you can skip while remaining above the threshold. Conversely, if your attendance is below the target, the tool solves: (Attended + y) / (Conducted + y) >= Target. In this case, 'y' represents the number of future classes you must attend consecutively, where each attendance increases both the numerator and the denominator, gradually raising your overall average."
      }}
      privacyNote="This tool processes your input directly in your browser. Your data does not need to be uploaded to an AlbedO Forge server for the calculation/conversion. All course logs and attendance statistics are calculated locally, maintaining your academic privacy."
      howItWorks="The tool models attendance ratios through algebraic inequalities. It evaluates your current fraction (Attended / Conducted) against the Target decimal. It increments future conducted classes iteratively in loops to solve for the boundary where the attendance drops below (for skipping) or rises above (for attending) your target percentage."
      howToUse={[
        { title: "Input Conducted Classes", desc: "Enter the total number of classes held for the course or subject so far." },
        { title: "Input Attended Classes", desc: "Enter the number of classes you were present for. This value must be less than or equal to the conducted count." },
        { title: "Set Your Target Goal", desc: "Define your university's minimum attendance threshold (typically 75% or 85%)." },
        { title: "Analyze Live Results", desc: "Review the advice card to see if you can skip classes, or check the minimum classes you need to attend consecutively." }
      ]}
      examples={[
        { name: "Safe Bunking Margin", desc: "You have attended 32 out of 40 classes (80%). Your target is 75%. The tool shows that you can safely skip the next 2 classes consecutively while remaining at 76.2%." },
        { name: "Recovering from Shortage", desc: "You have attended 15 out of 25 classes (60%). Your target is 75%. The tool calculates that you must attend the next 15 classes consecutively without missing to pull your score up to 75%." },
        { name: "Semester Buffer Planning", desc: "Input your projected total semester classes (e.g. 90 classes) to calculate the maximum number of classes you can miss (e.g. 22 misses) to stay above 75%." }
      ]}
      commonMistakes={[
        { title: "Attended More Than Held", desc: "Entering a higher number of attended sessions than conducted classes. This will trigger a validation warning." },
        { title: "100% Attendance Target", desc: "Setting the target to 100% if you have missed even a single class. Mathematically, you can never reach 100% again since the denominator grows." }
      ]}
      faq={[
        { q: "What does 'consecutive classes to attend' mean?", a: "This is the minimum number of upcoming classes you must attend in a row, without missing any, to reach your target percentage. Missing a class during this recovery period will increase the number of classes required." },
        { q: "Can I enter details for multiple subjects?", a: "Yes. Since the calculations occur locally in real-time, you can check your status for one subject, modify the values, and immediately calculate the status for another subject." },
        { q: "How are public holidays or cancelled classes handled?", a: "Only classes that are officially conducted and require attendance should be counted. Do not include holidays, cancelled sessions, or officially exempted leaves in the 'Conducted' count." },
        { q: "Why can't I reach a 100% target if I missed a class?", a: "If you have missed even a single class, your attendance can never reach exactly 100% again. Mathematically, the denominator (conducted) will always be larger than the numerator (attended), meaning 100% is impossible." }
      ]}
      relatedTools={['cgpa-calculator', 'roadmap-generator']}
    >
      <div className="space-y-6">
        
        {/* Form Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="label-text font-semibold">Classes Conducted (Total held)</label>
            <input
              type="number"
              min="0"
              value={conducted}
              onChange={(e) => setConducted(parseInt(e.target.value, 10) || '')}
              className="input-field"
              placeholder="e.g. 40"
            />
          </div>
          <div>
            <label className="label-text font-semibold">Classes Attended</label>
            <input
              type="number"
              min="0"
              value={attended}
              onChange={(e) => setAttended(parseInt(e.target.value, 10) || '')}
              className="input-field"
              placeholder="e.g. 32"
            />
          </div>
          <div>
            <label className="label-text font-semibold">Target Goal (%)</label>
            <input
              type="number"
              min="1"
              max="100"
              value={target}
              onChange={(e) => setTarget(parseFloat(e.target.value) || '')}
              className="input-field"
              placeholder="e.g. 75"
            />
          </div>
        </div>

        {/* Input Validation Error */}
        {errorMsg && (
          <div className="p-3.5 bg-rose-50 border border-rose-100 rounded-lg text-rose-600 text-xs font-semibold flex items-center gap-2 dark:bg-rose-950/20 dark:border-rose-900/30 dark:text-rose-455">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Results Block */}
        {!errorMsg && conducted > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-gray-100 dark:border-gray-800">
            {/* Current Pct Card */}
            <div className="p-5 bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-850 rounded-xl flex flex-col justify-between">
              <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">Current Attendance</span>
              <div className="my-2">
                <span className="text-4xl font-black text-gray-900 dark:text-white font-mono">{currentPct}%</span>
                <span className="text-xs text-gray-450 dark:text-gray-500 block mt-1">
                  ({attended} attended out of {conducted} sessions)
                </span>
              </div>
              <div className="pt-2">
                {parseFloat(currentPct) >= parseFloat(target) ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-450">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Above Target Goal
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-600 dark:text-rose-455">
                    <AlertCircle className="w-3.5 h-3.5" /> Below Target Goal
                  </span>
                )}
              </div>
            </div>

            {/* Analysis / Skipper Card */}
            <div className="p-5 bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-850 rounded-xl flex flex-col justify-between">
              <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">Action Plan</span>
              
              <div className="my-3">
                {status === 'on-track' && (
                  <div className="space-y-1">
                    <p className="text-sm font-bold text-gray-850 dark:text-gray-200">
                      You can skip next <span className="text-emerald-500 text-lg font-mono font-black">{count}</span> classes consecutively.
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                      If you bunk {count} classes, your attendance will drop to <span className="font-bold text-gray-800 dark:text-white">{nextPct}%</span>, keeping you safe above the {target}% target.
                    </p>
                  </div>
                )}

                {status === 'shortage' && (
                  <div className="space-y-1">
                    <p className="text-sm font-bold text-gray-850 dark:text-gray-200">
                      You must attend next <span className="text-rose-500 text-lg font-mono font-black">{count}</span> classes consecutively.
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                      Attending {count} more sessions without missing will elevate your average to <span className="font-bold text-gray-800 dark:text-white">{nextPct}%</span> to satisfy your {target}% goal.
                    </p>
                  </div>
                )}
              </div>

              <div className="text-[10px] text-gray-400 flex items-center gap-1.5 pt-1.5 border-t border-gray-100 dark:border-gray-900">
                <Info className="w-3.5 h-3.5 text-blue-500" />
                <span>Assumes no other sessions are scheduled beyond this projection.</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </ToolPageLayout>
  );
}
