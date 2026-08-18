import React, { useState, useEffect } from 'react';
import { ShieldCheck, Clipboard, RefreshCw, CheckCircle2, Info } from 'lucide-react';
import ToolPageLayout from '../../components/ToolPageLayout';
import { TOOLS } from '../../data/registry';
import { trackEvent } from '../../utils/analytics';

export default function PasswordGenerator() {
  const tool = TOOLS.find(t => t.id === 'password-generator');
  
  // Custom states
  const [length, setLength] = useState(16);
  const [includeUpper, setIncludeUpper] = useState(true);
  const [includeLower, setIncludeLower] = useState(true);
  const [includeNumbers, setIncludeNumbers] = useState(true);
  const [includeSymbols, setIncludeSymbols] = useState(true);
  const [excludeSimilar, setExcludeSimilar] = useState(false);

  const [password, setPassword] = useState('');
  const [copied, setCopied] = useState(false);
  const [strength, setStrength] = useState({ label: '', color: '', pct: 0 });

  const generatePassword = () => {
    let charset = '';
    let upper = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    let lower = 'abcdefghijklmnopqrstuvwxyz';
    let numbers = '01234556789';
    let symbols = '!@#$%^&*()_+-=[]{}|;:,.<>?';

    if (excludeSimilar) {
      // Remove i, l, i, L, o, 0, O, I, 1, |, etc.
      upper = upper.replace(/[IO]/g, '');
      lower = lower.replace(/[ilo]/g, '');
      numbers = numbers.replace(/[01]/g, '');
      symbols = symbols.replace(/[|]/g, '');
    }

    if (includeUpper) charset += upper;
    if (includeLower) charset += lower;
    if (includeNumbers) charset += numbers;
    if (includeSymbols) charset += symbols;

    if (!charset) {
      setPassword('');
      return;
    }

    let generated = '';
    // Use standard crypto random values if available, fallback to Math.random
    const array = new Uint32Array(length);
    if (window.crypto && window.crypto.getRandomValues) {
      window.crypto.getRandomValues(array);
    } else {
      for (let i = 0; i < length; i++) {
        array[i] = Math.floor(Math.random() * 1000000000);
      }
    }

    for (let i = 0; i < length; i++) {
      generated += charset.charAt(array[i] % charset.length);
    }

    setPassword(generated);
    calculateStrength(generated);
  };

  const calculateStrength = (pwd) => {
    if (!pwd) {
      setStrength({ label: 'None', color: 'bg-gray-300', pct: 0 });
      return;
    }

    let pool = 0;
    if (/[A-Z]/.test(pwd)) pool += 26;
    if (/[a-z]/.test(pwd)) pool += 26;
    if (/[0-9]/.test(pwd)) pool += 10;
    if (/[^A-Za-z0-9]/.test(pwd)) pool += 26;

    // Shannon Entropy: L * log2(pool)
    const entropy = pwd.length * Math.log2(pool);

    let label = 'Very Weak';
    let color = 'bg-rose-500';
    let pct = 20;

    if (entropy >= 80) {
      label = 'Very Strong';
      color = 'bg-emerald-500';
      pct = 100;
    } else if (entropy >= 60) {
      label = 'Strong';
      color = 'bg-teal-500';
      pct = 80;
    } else if (entropy >= 40) {
      label = 'Medium';
      color = 'bg-amber-500';
      pct = 50;
    } else if (entropy >= 25) {
      label = 'Weak';
      color = 'bg-orange-500';
      pct = 35;
    }

    setStrength({ label, color, pct });
  };

  useEffect(() => {
    generatePassword();
  }, [length, includeUpper, includeLower, includeNumbers, includeSymbols, excludeSimilar]);

  const handleGenerateFresh = () => {
    trackEvent('tool_complete', { tool_id: 'password-generator', action: 'generate' });
    generatePassword();
  };

  const handleCopy = () => {
    if (!password) return;
    trackEvent('copy', { tool_id: 'password-generator', action: 'copy' });
    navigator.clipboard.writeText(password);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <ToolPageLayout
      tool={tool}
      intro="The AlbedO Forge Password Generator is a high-security, browser-based cryptographic utility engineered to generate random, high-entropy passwords. In an age of frequent database leaks and advanced dictionary attacks, relying on simple passwords or common phrases is a significant risk. This tool gives you complete control over your credential strength, allowing you to choose lengths up to 64 characters, toggle specific character pools (uppercase, lowercase, numbers, symbols), exclude confusingly similar characters, and view real-time strength indicators. Since the generation uses standard Web Crypto interfaces locally on your machine, no passwords are sent over the network, ensuring absolute confidentiality."
      explanation={{
        title: "How Does Cryptographically Secure Password Generation Work?",
        content: "Standard random number generators (like Math.random in JavaScript) are pseudorandom, meaning their outputs are determined by mathematical formulas that can be predicted by attackers if they discover the starting seed value. Cryptographically Secure Pseudo-Random Number Generators (CSPRNGs), such as the Web Crypto API's window.crypto.getRandomValues, collect hardware-based system noise and hardware states to generate true, unpredictable entropy. The security of a password is measured in bits of entropy, which represents the number of guesses a brute-force algorithm would have to make. A password with 80+ bits of entropy is practically impossible to crack with modern computational power."
      }}
      privacyNote="This tool processes your input directly in your browser. Your data does not need to be uploaded to an AlbedO Forge server for the calculation/conversion. The generator runs completely offline, computing random arrays in your local sandbox."
      howItWorks="This utility calls the browser-native crypto.getRandomValues Web Crypto API to generate high-entropy bytes. It maps these bytes into a unified character pool matching your selected checkboxes. It handles character exclusion lists and builds a randomized sequence. It then scores the output using entropy formulas."
      howToUse={[
        { title: "Define Password Length", desc: "Use the slider to adjust the length of your password. We recommend at least 16 characters for critical accounts." },
        { title: "Toggle Character Sets", desc: "Select which character pools to include: uppercase letters, lowercase letters, numbers, and special symbols." },
        { title: "Apply Special Filters", desc: "Optionally check 'Exclude Similar Characters' (like o, O, 0, i, I, l, 1) to make the password easy to read when typed manually." },
        { title: "Inspect Strength and Export", desc: "Check the color-coded strength meter (Weak, Medium, Strong) and click Copy to transfer the password directly to your clipboard." }
      ]}
      examples={[
        { name: "Superuser & Root Accounts", desc: "Configure a 32-character password with all sets enabled to lock down critical cloud servers, Linux instances, or admin dashboards." },
        { name: "Wi-Fi Network Security", desc: "Generate a 20-character combination using letters and numbers, excluding similar characters, so guests can type the Wi-Fi key without confusion." },
        { name: "API Integration Tokens", desc: "Generate 64-character uppercase and lowercase strings to act as secure bearer tokens or secret keys between microservices." },
        { name: "Primary Email Accounts", desc: "Create a memorable yet highly random 16-character credential to secure your central email account, preventing recovery exploits." }
      ]}
      commonMistakes={[
        { title: "Password Length Too Small", desc: "Using lengths below 12 characters. Modern brute-force GPU rigs can exhaust shorter combinations quickly." },
        { title: "Omitting Symbols", desc: "Leaving out special characters. Mixing character pools raises the search space (entropy) significantly." }
      ]}
      faq={[
        { q: "Is it safe to generate passwords on this website?", a: "Yes. The entire code runs within your local sandbox. Because AlbedO Forge has no server-side connection for this tool, your keys never touch the web." },
        { q: "What makes a password strong?", a: "Password strength is determined by length and character diversity. A 16-character password containing a mix of symbols, numbers, and mixed-case letters has far higher complexity than a 25-character password containing only dictionary words." },
        { q: "Why should I exclude similar characters?", a: "Characters like 'i', 'I', 'l', 'L', '1', 'o', 'O', and '0' look nearly identical in many standard system fonts. Excluding them prevents typing mistakes when you need to read the password from a screen and enter it manually." },
        { q: "What is CSPRNG?", a: "CSPRNG stands for Cryptographically Secure Pseudo-Random Number Generator. Unlike normal random number engines, CSPRNGs utilize high-quality system entropy sources, making their generated outputs mathematically unpredictable." }
      ]}
      relatedTools={['unit-converter', 'date-difference-calculator', 'percentage-calculator']}
    >
      <div className="space-y-6">
        
        {/* Output Area */}
        <div className="space-y-2">
          <label className="label-text font-semibold">Generated Password</label>
          <div className="flex gap-2">
            <input
              type="text"
              readOnly
              value={password}
              className="input-field font-mono text-sm tracking-wide bg-gray-50 dark:bg-gray-950/60 font-semibold select-all"
            />
            <button
              onClick={handleGenerateFresh}
              className="btn-secondary px-3"
              title="Regenerate"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <button
              onClick={handleCopy}
              className="btn-primary px-4 shrink-0 flex items-center gap-1.5"
              disabled={!password}
            >
              <Clipboard className="w-4 h-4" />
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
        </div>

        {/* Strength Meter */}
        <div className="space-y-2">
          <div className="flex justify-between text-xs font-semibold">
            <span className="text-gray-500 dark:text-gray-400">Password Strength</span>
            <span className="text-gray-800 dark:text-white">{strength.label}</span>
          </div>
          <div className="w-full bg-gray-200 dark:bg-gray-850 h-2 rounded-full overflow-hidden">
            <div className={`h-full transition-all duration-300 ${strength.color}`} style={{ width: `${strength.pct}%` }}></div>
          </div>
        </div>

        {/* Options Selection */}
        <div className="pt-4 border-t border-gray-100 dark:border-gray-800 grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Sliders */}
          <div className="space-y-4">
            <h3 className="font-bold text-sm text-gray-900 dark:text-white font-mono">Parameters</h3>
            <div>
              <div className="flex justify-between text-xs font-semibold text-gray-650 dark:text-gray-400 mb-1">
                <span>Password Length</span>
                <span>{length} characters</span>
              </div>
              <input
                type="range"
                min="8"
                max="64"
                value={length}
                onChange={(e) => setLength(parseInt(e.target.value, 10))}
                className="w-full h-1.5 bg-gray-200 dark:bg-gray-800 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
            </div>
            
            <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-950 rounded-lg border border-gray-200 dark:border-gray-850">
              <div className="space-y-0.5">
                <span className="text-xs font-bold text-gray-800 dark:text-white block">Exclude Similar</span>
                <span className="text-[10px] text-gray-400 dark:text-gray-500 block">Omit ambiguous characters (e.g. 0, O, l, 1, I)</span>
              </div>
              <input
                type="checkbox"
                checked={excludeSimilar}
                onChange={(e) => setExcludeSimilar(e.target.checked)}
                className="w-4.5 h-4.5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Checkboxes Grid */}
          <div className="space-y-4">
            <h3 className="font-bold text-sm text-gray-900 dark:text-white font-mono">Character Groups</h3>
            <div className="grid grid-cols-2 gap-3">
              <label className="flex items-center gap-2.5 p-3 rounded-lg border border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-900/30 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeUpper}
                  onChange={(e) => setIncludeUpper(e.target.checked)}
                  className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <div className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                  <span>Uppercase</span>
                  <span className="block text-[10px] text-gray-400 font-mono mt-0.5">(A-Z)</span>
                </div>
              </label>

              <label className="flex items-center gap-2.5 p-3 rounded-lg border border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-900/30 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeLower}
                  onChange={(e) => setIncludeLower(e.target.checked)}
                  className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <div className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                  <span>Lowercase</span>
                  <span className="block text-[10px] text-gray-400 font-mono mt-0.5">(a-z)</span>
                </div>
              </label>

              <label className="flex items-center gap-2.5 p-3 rounded-lg border border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-900/30 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeNumbers}
                  onChange={(e) => setIncludeNumbers(e.target.checked)}
                  className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <div className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                  <span>Numbers</span>
                  <span className="block text-[10px] text-gray-400 font-mono mt-0.5">(0-9)</span>
                </div>
              </label>

              <label className="flex items-center gap-2.5 p-3 rounded-lg border border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-900/30 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeSymbols}
                  onChange={(e) => setIncludeSymbols(e.target.checked)}
                  className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <div className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                  <span>Symbols</span>
                  <span className="block text-[10px] text-gray-400 font-mono mt-0.5">(!@#$)</span>
                </div>
              </label>
            </div>
          </div>
        </div>

      </div>
    </ToolPageLayout>
  );
}
