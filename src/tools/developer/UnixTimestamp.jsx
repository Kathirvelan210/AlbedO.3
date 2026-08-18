import React, { useState, useEffect, useRef } from 'react';
import { Clock, Clipboard, RefreshCw, Play, Pause } from 'lucide-react';
import ToolPageLayout from '../../components/ToolPageLayout';
import { TOOLS } from '../../data/registry';
import { trackEvent } from '../../utils/analytics';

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

  const lastTrackedEpoch = useRef('');
  const lastTrackedDate = useRef('');

  useEffect(() => {
    lastTrackedEpoch.current = epochInput;
    lastTrackedDate.current = `${dateYear}-${dateMonth}-${dateDay}-${dateHour}-${dateMin}-${dateSec}`;
  }, []);

  useEffect(() => {
    if (!epochResult.local || epochError) return;
    if (epochInput === lastTrackedEpoch.current) return;

    const timer = setTimeout(() => {
      trackEvent('tool_use', { tool_id: 'unix-timestamp-converter', action: 'epoch_to_date' });
      lastTrackedEpoch.current = epochInput;
    }, 1500); // 1.5s debounce
    return () => clearTimeout(timer);
  }, [epochInput, epochResult, epochError]);

  useEffect(() => {
    if (!dateResult.s) return;
    const dateString = `${dateYear}-${dateMonth}-${dateDay}-${dateHour}-${dateMin}-${dateSec}`;
    if (dateString === lastTrackedDate.current) return;

    const timer = setTimeout(() => {
      trackEvent('tool_use', { tool_id: 'unix-timestamp-converter', action: 'date_to_epoch' });
      lastTrackedDate.current = dateString;
    }, 1500); // 1.5s debounce
    return () => clearTimeout(timer);
  }, [dateYear, dateMonth, dateDay, dateHour, dateMin, dateSec, dateResult]);

  // Utility copy functions
  const copyText = (text, fieldName) => {
    trackEvent('copy', { tool_id: 'unix-timestamp-converter', action: 'copy', field: fieldName });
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
      intro="The AlbedO Forge Unix Timestamp Converter is a robust browser-based utility designed to translate raw Unix epoch timestamps into readable date-time formats and vice versa. Unix time is the backbone of timekeeping in computing systems, counting the number of seconds that have elapsed since January 1, 1970 (UTC). This tool serves developers, system administrators, and database engineers by providing live local and UTC time ticks, instant conversion between seconds or milliseconds, and an interactive date-time picker. Everything runs fully client-side inside your browser, making it ideal for checking log records, setting up API session expirations, and debugging databases securely."
      explanation={{
        title: "What is a Unix Timestamp?",
        content: "A Unix timestamp (also known as Epoch time or POSIX time) is a system for describing a point in time, defined as the number of seconds that have elapsed since 00:00:00 Coordinated Universal Time (UTC), Thursday, 1 January 1970, minus leap seconds. It is widely used in Unix-like operating systems, database engines, and web applications because representing date and time as a single integer makes sorting, mathematical intervals, and database indexes much simpler. While standard Unix timestamps count in seconds (typically a 10-digit number), JavaScript and modern APIs often measure time in milliseconds (a 13-digit number) for greater precision."
      }}
      privacyNote="This tool processes your input directly in your browser. Your data does not need to be uploaded to an AlbedO Forge server for the calculation/conversion. All date conversions and live clock updates are calculated locally in your browser sandbox using native browser APIs."
      howItWorks="This tool parses numeric input using JavaScript's native Date object API. If seconds are selected, it multiplies the value by 1000 to convert to milliseconds before constructing the Date. Conversely, when creating a date from individual year, month, day selectors, it uses the local timezone constructor and divides the resulting millisecond value by 1000 to output standard Unix epoch seconds."
      howToUse={[
        { title: "Monitor Live Epoch Time", desc: "View the real-time ticking epoch clock. You can pause the live clock, copy the current count, or reset it at any time." },
        { title: "Convert Epoch to Date", desc: "Enter a 10-digit (seconds) or 13-digit (milliseconds) timestamp into the converter. Select the unit to see the instant GMT/UTC and local time formats." },
        { title: "Convert Date to Epoch", desc: "Use the interactive year, month, day, and time dropdowns or the calendar input to construct a custom date, and copy the resulting epoch output." }
      ]}
      examples={[
        { name: "API Expiry Validation", desc: "Generate epoch timestamps to configure JSON Web Token (JWT) claims like 'exp' (expiration time) or 'nbf' (not before)." },
        { name: "Parsing Database Log Files", desc: "Paste numeric timestamps extracted from error logs or database queries (such as MySQL or PostgreSQL) to understand exactly when events occurred in local time." },
        { name: "Scheduling Cron Jobs", desc: "Calculate the exact epoch time target for scheduling delayed tasks, queues, or background tasks." },
        { name: "Testing Boundary Conditions", desc: "Generate specific timestamps (such as leap years or UTC edge cases) to test date-handling routines in your application logic." }
      ]}
      commonMistakes={[
        { title: "Seconds vs Milliseconds", desc: "Mixing units. Milliseconds have 13 digits (e.g. 1700000000000) whereas seconds have 10 digits (e.g. 1700000000)." },
        { title: "Timezone Offsets", desc: "Assuming local time is UTC. Standard systems evaluate epochs relative to Greenwich Mean Time (GMT)." }
      ]}
      faq={[
        { q: "What is the difference between Unix time in seconds and milliseconds?", a: "Standard Unix time is measured in seconds (10 digits). However, many modern programming environments (like JavaScript and Java) use milliseconds (13 digits) to provide millisecond-level precision. Our tool supports both formats." },
        { q: "What timezone does the converter use?", a: "The converter simultaneously displays dates in Coordinated Universal Time (UTC) / Greenwich Mean Time (GMT) and your browser's local time zone, determined automatically by your operating system settings." },
        { q: "How are leap seconds handled in Unix time?", a: "Unix time is not a linear representation of time; it ignores leap seconds. When a leap second is added, the Unix clock repeats the last second of the day, causing a minor deviation from actual Earth rotation time." },
        { q: "What is the Year 2038 problem?", a: "Older systems store Unix time as a signed 32-bit integer, which will overflow on January 19, 2038, reverting to 1901. Modern systems and JavaScript solve this by storing time as 64-bit floating-point numbers, preventing issues for billions of years." }
      ]}
      relatedTools={['json-formatter', 'base64-converter', 'uuid-generator']}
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
