import React, { useState, useEffect } from 'react';
import { Clock, Clipboard, RefreshCw, Play, Pause } from 'lucide-react';
import ToolPageLayout from '../../components/ToolPageLayout';
import { TOOLS } from '../../data/registry';

export default function UnixTimestamp() {
  const tool = TOOLS.find(t => t.id === 'unix-timestamp-converter');

  // Live clock states
  const [liveEpoch, setLiveEpoch] = useState(Math.floor(Date.now() / 1000));
  const [isRunning, setIsRunning] = useState(true);
  const [clockCopied, setClockCopied] = useState(false);

  // Epoch to Date converter states
  const [epochInput, setEpochInput] = useState(Math.floor(Date.now() / 1000).toString());
  const [epochUnit, setEpochUnit] = useState('s'); // 's' or 'ms'
  const [epochResult, setEpochResult] = useState({ local: '', utc: '', iso: '' });
  const [epochError, setEpochError] = useState('');
  const [epochCopiedField, setEpochCopiedField] = useState('');

  // Date to Epoch converter states
  const [dateYear, setDateYear] = useState(new Date().getFullYear());
  const [dateMonth, setDateMonth] = useState(new Date().getMonth() + 1);
  const [dateDay, setDateDay] = useState(new Date().getDate());
  const [dateHour, setDateHour] = useState(new Date().getHours());
  const [dateMin, setDateMin] = useState(new Date().getMinutes());
  const [dateSec, setDateSec] = useState(new Date().getSeconds());
  const [dateResult, setDateResult] = useState({ s: 0, ms: 0 });

  // 1. Live Clock Ticker
  useEffect(() => {
    if (!isRunning) return;
    const interval = setInterval(() => {
      setLiveEpoch(Math.floor(Date.now() / 1000));
    }, 1000);
    return () => clearInterval(interval);
  }, [isRunning]);

  // 2. Convert Epoch to Date
  const handleEpochConvert = () => {
    setEpochError('');
    if (!epochInput.trim()) {
      setEpochResult({ local: '', utc: '', iso: '' });
      return;
    }

    try {
      const num = parseInt(epochInput.trim(), 10);
      if (isNaN(num)) throw new Error('Must be a valid integer number.');

      // Check if unit is seconds or milliseconds
      const timestamp = epochUnit === 's' ? num * 1000 : num;
      const date = new Date(timestamp);

      if (isNaN(date.getTime())) throw new Error('Invalid Date range.');

      setEpochResult({
        local: date.toString(),
        utc: date.toUTCString(),
        iso: date.toISOString()
      });
    } catch (err) {
      setEpochResult({ local: '', utc: '', iso: '' });
      setEpochError(err.message || 'Conversion error.');
    }
  };

  useEffect(() => {
    handleEpochConvert();
  }, [epochInput, epochUnit]);

  // 3. Convert Date to Epoch
  const handleDateConvert = () => {
    try {
      const date = new Date(
        dateYear,
        dateMonth - 1,
        dateDay,
        dateHour,
        dateMin,
        dateSec
      );
      
      const ms = date.getTime();
      const s = Math.floor(ms / 1000);

      setDateResult({ s, ms });
    } catch (e) {
      console.warn(e);
    }
  };

  useEffect(() => {
    handleDateConvert();
  }, [dateYear, dateMonth, dateDay, dateHour, dateMin, dateSec]);

  // Utility copy functions
  const copyText = (text, fieldName) => {
    navigator.clipboard.writeText(text);
    if (fieldName === 'live') {
      setClockCopied(true);
      setTimeout(() => setClockCopied(false), 2000);
    } else {
      setEpochCopiedField(fieldName);
      setTimeout(() => setEpochCopiedField(''), 2000);
    }
  };

  return (
    <ToolPageLayout
      tool={tool}
      privacyNote="Timestamp conversions are calculated locally using native Date prototype methods inside your browser session."
      howItWorks="The Unix epoch counts the elapsed seconds since January 1, 1970 00:00:00 UTC (excluding leap seconds). We parse this using standard JavaScript `Date` constructor timestamps (which count milliseconds)."
      howToUse={[
        { title: "Monitor Live Time", desc: "View active epoch clock counts, pause ticker feeds, or click to copy current counts." },
        { title: "Convert Epoch to Date", desc: "Enter a number, select whether it represents seconds or milliseconds, and inspect local/UTC formats." },
        { title: "Convert Date to Epoch", desc: "Use the dropdowns to construct a date and instantly export seconds/milliseconds counts." }
      ]}
      examples={[
        { name: "Debugging Log Timestamps", desc: "Paste numbers like 1782384000 to identify which log entries match developer shift patterns." },
        { name: "Setting API Token Expiry", desc: "Use the Date picker to select next week, copy the epoch seconds result, and place it in JWT headers." }
      ]}
      commonMistakes={[
        { title: "Seconds vs Milliseconds", desc: "Mixing units. Milliseconds have 13 digits (e.g. 1700000000000) whereas seconds have 10 digits (e.g. 1700000000)." },
        { title: "Timezone Offsets", desc: "Assuming local time is UTC. Standard systems evaluate epochs relative to Greenwich Mean Time (GMT)." }
      ]}
      faq={[
        { q: "What is the Year 2038 problem?", a: "Systems storing seconds as signed 32-bit integers will overflow on January 19, 2038. JavaScript uses 64-bit float numbers, avoiding this limitation." },
        { q: "Do Unix timestamps support leap seconds?", a: "No. The Unix time standard ignores leap seconds, resulting in a slightly drifted time offset over decades." }
      ]}
    >
      <div className="space-y-8">
        
        {/* Live Clock Widget */}
        <div className="p-5 bg-gradient-to-r from-blue-600/5 to-indigo-600/5 dark:from-blue-950/20 dark:to-indigo-950/20 border border-blue-100 dark:border-blue-900/40 rounded-xl flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] uppercase font-mono tracking-wider text-gray-400 dark:text-gray-500">Live Unix Epoch Clock</span>
              <p className="text-xl md:text-2xl font-black text-gray-800 dark:text-white font-mono mt-0.5 tracking-wider">
                {liveEpoch}
              </p>
            </div>
          </div>
          
          <div className="flex gap-2">
            <button
              onClick={() => setIsRunning(!isRunning)}
              className="btn-secondary text-xs py-1.5 px-3 flex items-center gap-1.5"
            >
              {isRunning ? (
                <>
                  <Pause className="w-3.5 h-3.5" /> Pause
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 text-emerald-500" /> Resume
                </>
              )}
            </button>
            <button
              onClick={() => copyText(liveEpoch.toString(), 'live')}
              className="btn-primary text-xs py-1.5 px-3 flex items-center gap-1.5"
            >
              <Clipboard className="w-3.5 h-3.5" />
              {clockCopied ? 'Copied' : 'Copy'}
            </button>
          </div>
        </div>

        {/* Two Columns: Epoch to Date & Date to Epoch */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pt-4 border-t border-gray-100 dark:border-gray-800">
          
          {/* Column A: Epoch to Date */}
          <div className="space-y-4">
            <h3 className="font-bold text-sm text-gray-900 dark:text-white font-mono">Convert Epoch to Date</h3>
            
            <div className="flex gap-2">
              <input
                type="text"
                value={epochInput}
                onChange={(e) => setEpochInput(e.target.value)}
                placeholder="Paste unix timestamp..."
                className="input-field py-2"
              />
              <select
                value={epochUnit}
                onChange={(e) => setEpochUnit(e.target.value)}
                className="input-field py-2 w-28 text-xs font-semibold shrink-0"
              >
                <option value="s">Seconds (10d)</option>
                <option value="ms">Millis (13d)</option>
              </select>
            </div>

            {epochError && (
              <span className="text-xs text-rose-500 font-semibold block">{epochError}</span>
            )}

            {!epochError && epochResult.iso && (
              <div className="space-y-3 pt-2 bg-gray-50 dark:bg-gray-950 p-4 rounded-xl border border-gray-200 dark:border-gray-850">
                {/* Local Date */}
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase block">Local Time</span>
                  <div className="flex justify-between items-center gap-2">
                    <span className="text-xs font-mono font-semibold truncate text-gray-800 dark:text-gray-200">{epochResult.local}</span>
                    <button
                      onClick={() => copyText(epochResult.local, 'local')}
                      className="text-xs text-blue-650 dark:text-blue-400 hover:underline shrink-0"
                    >
                      {epochCopiedField === 'local' ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                </div>

                {/* UTC Date */}
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase block">GMT / UTC Time</span>
                  <div className="flex justify-between items-center gap-2">
                    <span className="text-xs font-mono font-semibold truncate text-gray-800 dark:text-gray-200">{epochResult.utc}</span>
                    <button
                      onClick={() => copyText(epochResult.utc, 'utc')}
                      className="text-xs text-blue-650 dark:text-blue-400 hover:underline shrink-0"
                    >
                      {epochCopiedField === 'utc' ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                </div>

                {/* ISO String */}
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase block">ISO-8601 String</span>
                  <div className="flex justify-between items-center gap-2">
                    <span className="text-xs font-mono font-semibold truncate text-gray-800 dark:text-gray-200">{epochResult.iso}</span>
                    <button
                      onClick={() => copyText(epochResult.iso, 'iso')}
                      className="text-xs text-blue-650 dark:text-blue-400 hover:underline shrink-0"
                    >
                      {epochCopiedField === 'iso' ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Column B: Date to Epoch */}
          <div className="space-y-4">
            <h3 className="font-bold text-sm text-gray-900 dark:text-white font-mono">Convert Date to Epoch</h3>
            
            {/* Pickers Grid */}
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="text-[10px] text-gray-450 uppercase font-mono mb-1 block">Year</label>
                <input
                  type="number"
                  value={dateYear}
                  onChange={(e) => setDateYear(parseInt(e.target.value, 10) || new Date().getFullYear())}
                  className="input-field text-center text-xs py-1.5"
                />
              </div>
              <div>
                <label className="text-[10px] text-gray-450 uppercase font-mono mb-1 block">Month (1-12)</label>
                <input
                  type="number"
                  min="1"
                  max="12"
                  value={dateMonth}
                  onChange={(e) => setDateMonth(parseInt(e.target.value, 10) || 1)}
                  className="input-field text-center text-xs py-1.5"
                />
              </div>
              <div>
                <label className="text-[10px] text-gray-450 uppercase font-mono mb-1 block">Day (1-31)</label>
                <input
                  type="number"
                  min="1"
                  max="31"
                  value={dateDay}
                  onChange={(e) => setDateDay(parseInt(e.target.value, 10) || 1)}
                  className="input-field text-center text-xs py-1.5"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="text-[10px] text-gray-450 uppercase font-mono mb-1 block">Hour (0-23)</label>
                <input
                  type="number"
                  min="0"
                  max="23"
                  value={dateHour}
                  onChange={(e) => setDateHour(parseInt(e.target.value, 10) || 0)}
                  className="input-field text-center text-xs py-1.5"
                />
              </div>
              <div>
                <label className="text-[10px] text-gray-450 uppercase font-mono mb-1 block">Minute (0-59)</label>
                <input
                  type="number"
                  min="0"
                  max="59"
                  value={dateMin}
                  onChange={(e) => setDateMin(parseInt(e.target.value, 10) || 0)}
                  className="input-field text-center text-xs py-1.5"
                />
              </div>
              <div>
                <label className="text-[10px] text-gray-450 uppercase font-mono mb-1 block">Second (0-59)</label>
                <input
                  type="number"
                  min="0"
                  max="59"
                  value={dateSec}
                  onChange={(e) => setDateSec(parseInt(e.target.value, 10) || 0)}
                  className="input-field text-center text-xs py-1.5"
                />
              </div>
            </div>

            {/* Results */}
            <div className="pt-2 bg-gray-50 dark:bg-gray-950 p-4 rounded-xl border border-gray-200 dark:border-gray-850 space-y-3">
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase block">Epoch Seconds</span>
                <div className="flex justify-between items-center gap-2">
                  <span className="text-sm font-mono font-bold text-blue-600 dark:text-blue-400">{dateResult.s}</span>
                  <button
                    onClick={() => copyText(dateResult.s.toString(), 'sec')}
                    className="text-xs text-blue-650 dark:text-blue-400 hover:underline"
                  >
                    {epochCopiedField === 'sec' ? 'Copied' : 'Copy'}
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase block">Epoch Milliseconds</span>
                <div className="flex justify-between items-center gap-2">
                  <span className="text-sm font-mono font-bold text-blue-650 dark:text-blue-400">{dateResult.ms}</span>
                  <button
                    onClick={() => copyText(dateResult.ms.toString(), 'ms')}
                    className="text-xs text-blue-650 dark:text-blue-400 hover:underline"
                  >
                    {epochCopiedField === 'ms' ? 'Copied' : 'Copy'}
                  </button>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </ToolPageLayout>
  );
}
