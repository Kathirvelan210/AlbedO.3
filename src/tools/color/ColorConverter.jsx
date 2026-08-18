import React, { useState, useEffect, useRef } from 'react';
import { Palette, Clipboard, AlertCircle, CheckCircle2, Info } from 'lucide-react';
import ToolPageLayout from '../../components/ToolPageLayout';
import { TOOLS } from '../../data/registry';
import { trackEvent } from '../../utils/analytics';

export default function ColorConverter() {
  const tool = TOOLS.find(t => t.id === 'color-converter');

  // Input states
  const [hexColor, setHexColor] = useState('#2563eb');
  
  // Contrast states
  const [fgColor, setFgColor] = useState('#ffffff');
  const [bgColor, setBgColor] = useState('#2563eb');

  // Outputs
  const [colorFormats, setColorFormats] = useState({ rgb: '', hsl: '', cmyk: '' });
  const [copiedField, setCopiedField] = useState('');
  const [contrastRatio, setContrastRatio] = useState('1.0');
  const [wcagResults, setWcagResults] = useState({ aaNormal: false, aaLarge: false, aaaNormal: false, aaaLarge: false });

  // 1. Color Conversions Logic
  const hexToRgb = (hex) => {
    const cleanHex = hex.trim().replace(/^#/, '');
    if (cleanHex.length !== 6 && cleanHex.length !== 3) return null;
    
    let r = 0, g = 0, b = 0;
    if (cleanHex.length === 6) {
      r = parseInt(cleanHex.substring(0, 2), 16);
      g = parseInt(cleanHex.substring(2, 4), 16);
      b = parseInt(cleanHex.substring(4, 6), 16);
    } else {
      r = parseInt(cleanHex.charAt(0) + cleanHex.charAt(0), 16);
      g = parseInt(cleanHex.charAt(1) + cleanHex.charAt(1), 16);
      b = parseInt(cleanHex.charAt(2) + cleanHex.charAt(2), 16);
    }
    return { r, g, b };
  };

  const rgbToHsl = (r, g, b) => {
    r /= 255;
    g /= 255;
    b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h = 0, s = 0, l = (max + min) / 2;

    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case r: h = (g - b) / d + (g < b ? 6 : 0); break;
        case g: h = (b - r) / d + 2; break;
        case b: h = (r - g) / d + 4; break;
      }
      h /= 6;
    }
    return {
      h: Math.round(h * 360),
      s: Math.round(s * 100),
      l: Math.round(l * 100)
    };
  };

  const rgbToCmyk = (r, g, b) => {
    let c = 1 - (r / 255);
    let m = 1 - (g / 255);
    let y = 1 - (b / 255);
    let k = Math.min(c, m, y);

    if (k === 1) {
      return { c: 0, m: 0, y: 0, k: 100 };
    }

    c = Math.round(((c - k) / (1 - k)) * 100);
    m = Math.round(((m - k) / (1 - k)) * 100);
    y = Math.round(((y - k) / (1 - k)) * 100);
    k = Math.round(k * 100);

    return { c, m, y, k };
  };

  const handleColorChange = (hexVal) => {
    if (!/^#[0-9A-Fa-f]{3,6}$/.test(hexVal)) {
      return; // Wait for valid hex typing
    }

    const rgb = hexToRgb(hexVal);
    if (!rgb) return;

    const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
    const cmyk = rgbToCmyk(rgb.r, rgb.g, rgb.b);

    setColorFormats({
      rgb: `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`,
      hsl: `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`,
      cmyk: `cmyk(${cmyk.c}%, ${cmyk.m}%, ${cmyk.y}%, ${cmyk.k}%)`
    });
  };

  useEffect(() => {
    handleColorChange(hexColor);
  }, [hexColor]);

  // 2. WCAG Contrast Check Logic
  const getRelativeLuminance = (r, g, b) => {
    const a = [r, g, b].map((v) => {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return a[0] * 0.2126 + a[1] * 0.7152 + a[2] * 0.0722;
  };

  const calculateContrast = () => {
    const rgb1 = hexToRgb(fgColor);
    const rgb2 = hexToRgb(bgColor);
    if (!rgb1 || !rgb2) return;

    const l1 = getRelativeLuminance(rgb1.r, rgb1.g, rgb1.b);
    const l2 = getRelativeLuminance(rgb2.r, rgb2.g, rgb2.b);

    const brightest = Math.max(l1, l2);
    const darkest = Math.min(l1, l2);

    const ratio = (brightest + 0.05) / (darkest + 0.05);
    setContrastRatio(ratio.toFixed(2));

    // WCAG requirements:
    // AA Normal text: 4.5:1, AA Large text (18pt+ or bold): 3:1
    // AAA Normal text: 7:1, AAA Large text: 4.5:1
    setWcagResults({
      aaNormal: ratio >= 4.5,
      aaLarge: ratio >= 3.0,
      aaaNormal: ratio >= 7.0,
      aaaLarge: ratio >= 4.5
    });
  };

  useEffect(() => {
    calculateContrast();
  }, [fgColor, bgColor]);

  const lastTrackedHex = useRef('');
  useEffect(() => {
    lastTrackedHex.current = hexColor;
  }, []);

  useEffect(() => {
    if (!colorFormats.rgb) return;
    if (hexColor === lastTrackedHex.current) return;

    const timer = setTimeout(() => {
      trackEvent('tool_use', { tool_id: 'color-converter', action: 'convert' });
      lastTrackedHex.current = hexColor;
    }, 1500); // 1.5s debounce
    return () => clearTimeout(timer);
  }, [hexColor, colorFormats]);

  const handleCopy = (text, fieldName) => {
    trackEvent('copy', { tool_id: 'color-converter', action: 'copy', format: fieldName });
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    setTimeout(() => setCopiedField(''), 2000);
  };

  return (
    <ToolPageLayout
      tool={tool}
      intro="The AlbedO Forge Color Converter & Contrast Checker is a premium browser tool designed for UI/UX designers, front-end developers, and accessibility managers. Color styling online requires converting between different formats like HEX, RGB, HSL, and CMYK to suit various design tools and CSS specifications. Furthermore, modern web design demands accessibility, requiring all text to have sufficient contrast against its background. This tool combines a multi-format color converter with a real-time Web Content Accessibility Guidelines (WCAG) contrast inspector, testing your foreground and background color pairings against AA and AAA rating criteria. It runs entirely locally on your machine, enabling you to build beautiful, compliant palettes privately."
      explanation={{
        title: "Understanding Color Formats and Contrast Ratios",
        content: "Digital screens display colors by mixing Red, Green, and Blue light (RGB). HEX codes represent these values in hexadecimal format (e.g., #FFFFFF). HSL models colors by Hue (color angle on a 360-degree circle), Saturation (vibrancy percentage), and Lightness (brightness percentage), making it highly intuitive for design systems. CMYK represents Cyan, Magenta, Yellow, and Key (black) inks used in physical printing. Accessibility contrast is the visual luminance difference between text and its background. WCAG requires a contrast ratio of at least 4.5:1 for normal text under AA standards, and 7:1 under AAA standards. Large or bold text has a lower threshold (3:1 for AA and 4.5:1 for AAA) because larger letter strokes are easier to read."
      }}
      privacyNote="This tool processes your input directly in your browser. Your data does not need to be uploaded to an AlbedO Forge server for the calculation/conversion. All color translations and contrast calculations are processed client-side."
      howItWorks="This utility calculates color transformations using mathematical conversions. For HSL, it scales RGB to decimals, finds the maximum/minimum range, and calculates saturation and hue angles. Contrast ratios are computed by calculating relative luminance values using standard WCAG weights (0.2126 for red, 0.7152 for green, and 0.0722 for blue) and solving the formula: (L1 + 0.05) / (L2 + 0.05)."
      howToUse={[
        { title: "Select or Input Color", desc: "Use the color picker circle to select a visual shade, or type an exact HEX color code into the input field." },
        { title: "Read Formats", desc: "Observe the converted values in HEX, RGB, HSL, and CMYK blocks. Click the copy icon to save any format instantly." },
        { title: "Evaluate Contrast Ratio", desc: "Input your text color (Foreground) and background color in the Contrast Checker section." },
        { title: "Review WCAG Compliance", desc: "Check the rating pills to verify if your combination passes AA or AAA standards for small and large text." }
      ]}
      examples={[
        { name: "Button Component Design", desc: "Input #FFFFFF as text color and #0055FF as background. The checker displays a 5.6:1 contrast ratio, indicating a Pass for AA standard normal text." },
        { name: "Converting Design Palettes", desc: "Paste HEX codes from tools like Figma or Adobe XD, and convert them to HSL for writing clean, adjustable CSS variables." },
        { name: "Evaluating Dark Mode Compliance", desc: "Test dark grey background tones against standard text colors to ensure night reading modes remain legible for visually impaired users." },
        { name: "Print and Media Matching", desc: "Convert digital hex values to CMYK to match your web branding on physical banners, business cards, and merchandise." }
      ]}
      commonMistakes={[
        { title: "Ignoring Color Blindness", desc: "Relying on color alone to convey meaning. Ensure contrast ratios exceed 4.5:1 for accessibility." }
      ]}
      faq={[
        { q: "What is WCAG?", a: "WCAG stands for Web Content Accessibility Guidelines. It is the international standard for making web content accessible to users with visual, auditory, or cognitive disabilities." },
        { q: "What is the difference between AA and AAA ratings?", a: "AA is the standard compliance target for most commercial websites (requiring a 4.5:1 contrast for normal text). AAA is a higher, stricter level of accessibility (requiring a 7:1 contrast) often required for government, educational, and medical sites." },
        { q: "What is considered 'Large Text' under WCAG?", a: "Large text is defined as text that is 18pt (24px) or larger, or 14pt (18.67px) bold or larger, which has lower contrast requirements due to thicker stroke widths." },
        { q: "Why do I need CMYK?", a: "CMYK is the color model used for physical ink printing. If you plan to print digital designs, converting RGB/HEX colors to CMYK helps ensure the printed colors match the screen appearance." }
      ]}
      relatedTools={['image-resizer', 'qr-code-generator']}
    >
      <div className="space-y-8">
        
        {/* Section A: Color Converter */}
        <div className="space-y-4">
          <h2 className="text-sm font-bold text-gray-900 dark:text-white font-mono flex items-center gap-1.5 border-b border-gray-100 dark:border-gray-800 pb-2">
            <Palette className="w-4 h-4 text-blue-500" /> Color Format Converter
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
            {/* Picker Input */}
            <div className="space-y-2">
              <label className="label-text font-semibold">Select Color</label>
              <div className="flex gap-3">
                <input
                  type="color"
                  value={hexColor}
                  onChange={(e) => setHexColor(e.target.value)}
                  className="w-12 h-12 p-0 border border-gray-300 dark:border-gray-700 rounded-lg overflow-hidden cursor-pointer bg-white dark:bg-gray-800"
                />
                <input
                  type="text"
                  value={hexColor}
                  onChange={(e) => setHexColor(e.target.value)}
                  placeholder="#000000"
                  maxLength={7}
                  className="input-field text-center font-mono py-2"
                />
              </div>
            </div>

            {/* Results Grid */}
            <div className="md:col-span-2 space-y-3 bg-gray-50 dark:bg-gray-950 p-4 rounded-xl border border-gray-200 dark:border-gray-850">
              {/* HEX */}
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-gray-400 uppercase font-mono">HEX</span>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-gray-800 dark:text-gray-205">{hexColor}</span>
                  <button
                    onClick={() => handleCopy(hexColor, 'hex')}
                    className="text-blue-650 dark:text-blue-400 hover:underline"
                  >
                    {copiedField === 'hex' ? 'Copied' : 'Copy'}
                  </button>
                </div>
              </div>

              {/* RGB */}
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-gray-400 uppercase font-mono">RGB</span>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-gray-800 dark:text-gray-205">{colorFormats.rgb}</span>
                  <button
                    onClick={() => handleCopy(colorFormats.rgb, 'rgb')}
                    className="text-blue-650 dark:text-blue-400 hover:underline"
                  >
                    {copiedField === 'rgb' ? 'Copied' : 'Copy'}
                  </button>
                </div>
              </div>

              {/* HSL */}
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-gray-400 uppercase font-mono">HSL</span>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-gray-800 dark:text-gray-205">{colorFormats.hsl}</span>
                  <button
                    onClick={() => handleCopy(colorFormats.hsl, 'hsl')}
                    className="text-blue-650 dark:text-blue-400 hover:underline"
                  >
                    {copiedField === 'hsl' ? 'Copied' : 'Copy'}
                  </button>
                </div>
              </div>

              {/* CMYK */}
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-gray-400 uppercase font-mono">CMYK</span>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-gray-800 dark:text-gray-205">{colorFormats.cmyk}</span>
                  <button
                    onClick={() => handleCopy(colorFormats.cmyk, 'cmyk')}
                    className="text-blue-650 dark:text-blue-400 hover:underline"
                  >
                    {copiedField === 'cmyk' ? 'Copied' : 'Copy'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Section B: WCAG Contrast Checker */}
        <div className="space-y-4 pt-6 border-t border-gray-100 dark:border-gray-850">
          <h2 className="text-sm font-bold text-gray-900 dark:text-white font-mono flex items-center gap-1.5 border-b border-gray-100 dark:border-gray-800 pb-2">
            <Palette className="w-4 h-4 text-emerald-500" /> WCAG Contrast Accessibility Checker
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Input Options & Live Preview */}
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label-text">Foreground (Text) Color</label>
                  <div className="flex gap-2">
                    <input
                      type="color"
                      value={fgColor}
                      onChange={(e) => setFgColor(e.target.value)}
                      className="w-10 h-10 p-0 border border-gray-300 rounded-lg overflow-hidden cursor-pointer"
                    />
                    <input
                      type="text"
                      value={fgColor}
                      onChange={(e) => setFgColor(e.target.value)}
                      maxLength={7}
                      className="input-field text-xs text-center font-mono py-1.5"
                    />
                  </div>
                </div>
                <div>
                  <label className="label-text">Background Color</label>
                  <div className="flex gap-2">
                    <input
                      type="color"
                      value={bgColor}
                      onChange={(e) => setBgColor(e.target.value)}
                      className="w-10 h-10 p-0 border border-gray-300 rounded-lg overflow-hidden cursor-pointer"
                    />
                    <input
                      type="text"
                      value={bgColor}
                      onChange={(e) => setBgColor(e.target.value)}
                      maxLength={7}
                      className="input-field text-xs text-center font-mono py-1.5"
                    />
                  </div>
                </div>
              </div>

              {/* Preview Box */}
              <div className="space-y-2">
                <span className="text-[10px] text-gray-400 font-bold uppercase block">Sample Preview</span>
                <div
                  className="p-6 rounded-xl border border-gray-250 flex flex-col items-center justify-center text-center transition-all duration-150 h-32"
                  style={{ color: fgColor, backgroundColor: bgColor }}
                >
                  <span className="text-base font-bold">This is Normal Text (16px)</span>
                  <span className="text-xs mt-1 font-semibold opacity-80">This is descriptive detail text (12px)</span>
                </div>
              </div>
            </div>

            {/* Results & Passes/Fails */}
            <div className="p-6 bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-850 rounded-xl flex flex-col justify-between">
              <div>
                <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">Contrast Ratio</span>
                <p className="text-4xl font-black text-gray-900 dark:text-white font-mono mt-1">{contrastRatio} : 1</p>
              </div>

              <div className="space-y-3.5 my-6">
                {/* AA Normal */}
                <div className="flex justify-between items-center text-xs">
                  <div className="space-y-0.5">
                    <span className="font-bold text-gray-850 dark:text-gray-200 block">WCAG AA (Normal Text)</span>
                    <span className="text-[10px] text-gray-450 dark:text-gray-500 block">Requires contrast &gt;= 4.5:1</span>
                  </div>
                  {wcagResults.aaNormal ? (
                    <span className="px-2.5 py-1 text-[10px] font-extrabold uppercase bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-450 border border-emerald-100 rounded-md">Pass</span>
                  ) : (
                    <span className="px-2.5 py-1 text-[10px] font-extrabold uppercase bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-455 border border-rose-100 rounded-md">Fail</span>
                  )}
                </div>

                {/* AA Large */}
                <div className="flex justify-between items-center text-xs">
                  <div className="space-y-0.5">
                    <span className="font-bold text-gray-850 dark:text-gray-200 block">WCAG AA (Large Text)</span>
                    <span className="text-[10px] text-gray-450 dark:text-gray-500 block">Requires contrast &gt;= 3.0:1</span>
                  </div>
                  {wcagResults.aaLarge ? (
                    <span className="px-2.5 py-1 text-[10px] font-extrabold uppercase bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-455 border border-emerald-100 rounded-md">Pass</span>
                  ) : (
                    <span className="px-2.5 py-1 text-[10px] font-extrabold uppercase bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-455 border border-rose-100 rounded-md">Fail</span>
                  )}
                </div>

                {/* AAA Normal */}
                <div className="flex justify-between items-center text-xs">
                  <div className="space-y-0.5">
                    <span className="font-bold text-gray-850 dark:text-gray-200 block">WCAG AAA (Normal Text)</span>
                    <span className="text-[10px] text-gray-450 dark:text-gray-500 block">Requires contrast &gt;= 7.0:1</span>
                  </div>
                  {wcagResults.aaaNormal ? (
                    <span className="px-2.5 py-1 text-[10px] font-extrabold uppercase bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-455 border border-emerald-100 rounded-md">Pass</span>
                  ) : (
                    <span className="px-2.5 py-1 text-[10px] font-extrabold uppercase bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-455 border border-rose-100 rounded-md">Fail</span>
                  )}
                </div>

                {/* AAA Large */}
                <div className="flex justify-between items-center text-xs">
                  <div className="space-y-0.5">
                    <span className="font-bold text-gray-850 dark:text-gray-200 block">WCAG AAA (Large Text)</span>
                    <span className="text-[10px] text-gray-450 dark:text-gray-500 block">Requires contrast &gt;= 4.5:1</span>
                  </div>
                  {wcagResults.aaaLarge ? (
                    <span className="px-2.5 py-1 text-[10px] font-extrabold uppercase bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-455 border border-emerald-100 rounded-md">Pass</span>
                  ) : (
                    <span className="px-2.5 py-1 text-[10px] font-extrabold uppercase bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-455 border border-rose-100 rounded-md">Fail</span>
                  )}
                </div>
              </div>

              <div className="text-[10px] text-gray-400 flex items-center gap-1">
                <Info className="w-3.5 h-3.5 text-blue-500" />
                <span>Ratios check contrast boundaries for text legibility.</span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </ToolPageLayout>
  );
}
