import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './layout/Layout';

// Core Pages (Statically imported for fast initial load)
import Home from './pages/Home';
import ToolsDirectory from './pages/ToolsDirectory';
import CategoryView from './pages/CategoryView';
import About from './pages/About';
import Contact from './pages/Contact';
import Privacy from './pages/Privacy';
import Terms from './pages/Terms';
import Cookies from './pages/Cookies';
import Disclaimer from './pages/Disclaimer';
import Sitemap from './pages/Sitemap';
import NotFound from './pages/NotFound';

// Lazy Loaded individual tools for bundle code splitting
const QrGenerator = lazy(() => import('./tools/utility/QrGenerator'));
const JsonFormatter = lazy(() => import('./tools/developer/JsonFormatter'));
const Base64Converter = lazy(() => import('./tools/developer/Base64Converter'));
const UuidGenerator = lazy(() => import('./tools/developer/UuidGenerator'));
const UnixTimestamp = lazy(() => import('./tools/developer/UnixTimestamp'));
const CgpaCalculator = lazy(() => import('./tools/student/CgpaCalculator'));
const AttendanceCalculator = lazy(() => import('./tools/student/AttendanceCalculator'));
const PasswordGenerator = lazy(() => import('./tools/utility/PasswordGenerator'));
const WordCounter = lazy(() => import('./tools/text/WordCounter'));
const CaseConverter = lazy(() => import('./tools/text/CaseConverter'));
const LoremIpsumGenerator = lazy(() => import('./tools/text/LoremIpsumGenerator'));
const ColorConverter = lazy(() => import('./tools/color/ColorConverter'));
const UnitConverter = lazy(() => import('./tools/utility/UnitConverter'));
const DateCalculator = lazy(() => import('./tools/utility/DateCalculator'));
const PercentageCalculator = lazy(() => import('./tools/utility/PercentageCalculator'));
const ImageResizer = lazy(() => import('./tools/image/ImageResizer'));
const CsvToJsonConverter = lazy(() => import('./tools/file/CsvToJsonConverter'));
const RoadmapGenerator = lazy(() => import('./tools/career/RoadmapGenerator'));

// Simple loading indicator fallback
const ToolLoadingFallback = () => (
  <div className="flex flex-col items-center justify-center min-h-[350px] space-y-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-6 text-center">
    <div className="w-8 h-8 rounded-full border-4 border-blue-200 border-t-blue-600 animate-spin"></div>
    <span className="text-xs text-gray-500 font-mono">Loading tool interface...</span>
  </div>
);

export default function App() {
  return (
    <Router>
      <Layout>
        <Suspense fallback={<ToolLoadingFallback />}>
          <Routes>
            {/* Core Routes */}
            <Route path="/" element={<Home />} />
            <Route path="/tools" element={<ToolsDirectory />} />
            <Route path="/tools/:categoryId" element={<CategoryView />} />
            
            {/* Information & Legal Routes */}
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/terms" element={<Terms />} />
            <Route path="/cookies" element={<Cookies />} />
            <Route path="/disclaimer" element={<Disclaimer />} />
            <Route path="/sitemap" element={<Sitemap />} />

            {/* Individual Tool Routes */}
            <Route path="/tools/qr-code-generator" element={<QrGenerator />} />
            <Route path="/tools/developer/json-formatter" element={<JsonFormatter />} />
            <Route path="/tools/developer/base64-converter" element={<Base64Converter />} />
            <Route path="/tools/developer/uuid-generator" element={<UuidGenerator />} />
            <Route path="/tools/developer/unix-timestamp-converter" element={<UnixTimestamp />} />
            <Route path="/tools/student/cgpa-calculator" element={<CgpaCalculator />} />
            <Route path="/tools/student/attendance-calculator" element={<AttendanceCalculator />} />
            <Route path="/tools/utility/password-generator" element={<PasswordGenerator />} />
            <Route path="/tools/text/word-counter" element={<WordCounter />} />
            <Route path="/tools/text/case-converter" element={<CaseConverter />} />
            <Route path="/tools/text/lorem-ipsum-generator" element={<LoremIpsumGenerator />} />
            <Route path="/tools/color/color-converter" element={<ColorConverter />} />
            <Route path="/tools/utility/unit-converter" element={<UnitConverter />} />
            <Route path="/tools/utility/date-difference-calculator" element={<DateCalculator />} />
            <Route path="/tools/utility/percentage-calculator" element={<PercentageCalculator />} />
            <Route path="/tools/image/image-resizer" element={<ImageResizer />} />
            <Route path="/tools/file/csv-to-json-converter" element={<CsvToJsonConverter />} />
            <Route path="/tools/career/roadmap-generator" element={<RoadmapGenerator />} />

            {/* Fallback route */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </Layout>
    </Router>
  );
}
