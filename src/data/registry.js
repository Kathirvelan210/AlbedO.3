// Tool Registry - Single source of truth for all tools on AlbedO Forge

export const CATEGORIES = {
  developer: {
    id: 'developer',
    name: 'Developer Tools',
    description: 'Formatters, parsers, decoders, and utilities for coding and debugging.',
    color: 'from-blue-500/10 to-indigo-500/10 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-800'
  },
  student: {
    id: 'student',
    name: 'Student Tools',
    description: 'Calculators for GPA, CGPA, grades, attendance, and study planning.',
    color: 'from-emerald-500/10 to-teal-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800'
  },
  utility: {
    id: 'utility',
    name: 'Utility Tools',
    description: 'Everyday tools for math, calculations, and conversions.',
    color: 'from-purple-500/10 to-pink-500/10 text-purple-600 dark:text-purple-400 border-purple-200 dark:border-purple-800'
  },
  text: {
    id: 'text',
    name: 'Text & Content Tools',
    description: 'Analyzers, counters, formatters, and generators for text documents.',
    color: 'from-amber-500/10 to-orange-500/10 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-800'
  },
  color: {
    id: 'color',
    name: 'Color Tools',
    description: 'Converters, checkers, and generators for web designers.',
    color: 'from-rose-500/10 to-red-500/10 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-800'
  },
  image: {
    id: 'image',
    name: 'Image Tools',
    description: 'Fast, secure browser-side image processing, compression, and conversion.',
    color: 'from-cyan-500/10 to-sky-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-200 dark:border-cyan-800'
  },
  file: {
    id: 'file',
    name: 'File Tools',
    description: 'Inspect and convert file formats locally in your browser.',
    color: 'from-violet-500/10 to-fuchsia-500/10 text-violet-600 dark:text-violet-400 border-violet-200 dark:border-violet-800'
  },
  career: {
    id: 'career',
    name: 'Career & Growth Tools',
    description: 'Tools for developer roadmap planning, resume metrics, and mock interviews.',
    color: 'from-lime-500/10 to-green-500/10 text-lime-600 dark:text-lime-400 border-lime-200 dark:border-lime-800'
  }
};

export const TOOLS = [
  // Flagship Tool (Root Utility)
  {
    id: 'qr-code-generator',
    name: 'QR Code Generator',
    slug: 'qr-code-generator',
    description: 'Generate customizable, high-resolution QR codes for URLs, Wi-Fi, vCards, text, and location entirely in your browser.',
    category: 'utility',
    keywords: ['qr', 'qrcode', 'generator', 'wifi qr', 'vcard', 'barcode', 'scan'],
    route: '/tools/qr-code-generator',
    icon: 'QrCode',
    featured: true
  },
  // Developer Tools
  {
    id: 'json-formatter',
    name: 'JSON Formatter & Validator',
    slug: 'json-formatter',
    description: 'Format, validate, beautify, and minify JSON data with interactive syntax error highlighting.',
    category: 'developer',
    keywords: ['json', 'formatter', 'validator', 'beautify', 'minify', 'pretty print', 'parse'],
    route: '/tools/developer/json-formatter',
    icon: 'FileJson',
    featured: true
  },
  {
    id: 'base64-converter',
    name: 'Base64 Encoder & Decoder',
    slug: 'base64-converter',
    description: 'Convert text to Base64 encoding and decode Base64 back to readable text securely.',
    category: 'developer',
    keywords: ['base64', 'encode', 'decode', 'encoder', 'decoder', 'binary', 'obfuscate'],
    route: '/tools/developer/base64-converter',
    icon: 'Binary',
    featured: true
  },
  {
    id: 'uuid-generator',
    name: 'UUID Generator',
    slug: 'uuid-generator',
    description: 'Generate single or bulk RFC4122-compliant Version 4 UUIDs (Universally Unique Identifiers).',
    category: 'developer',
    keywords: ['uuid', 'guid', 'generator', 'uuidv4', 'random id', 'bulk uuid', 'unique key'],
    route: '/tools/developer/uuid-generator',
    icon: 'KeyRound',
    featured: true
  },
  {
    id: 'unix-timestamp-converter',
    name: 'Unix Timestamp Converter',
    slug: 'unix-timestamp-converter',
    description: 'Convert Unix epoch timestamps to human-readable dates and vice-versa, with active local time ticks.',
    category: 'developer',
    keywords: ['unix', 'timestamp', 'epoch', 'seconds', 'milliseconds', 'date converter', 'utc', 'gmt'],
    route: '/tools/developer/unix-timestamp-converter',
    icon: 'Clock',
    featured: false
  },
  // Student Tools
  {
    id: 'cgpa-calculator',
    name: 'GPA & CGPA Calculator',
    slug: 'cgpa-calculator',
    description: 'Calculate semester SGPA and aggregate CGPA based on custom grade weights, credits, and institution formulas.',
    category: 'student',
    keywords: ['gpa', 'cgpa', 'sgpa', 'calculator', 'marks', 'credits', 'university grades', 'college'],
    route: '/tools/student/cgpa-calculator',
    icon: 'GraduationCap',
    featured: true
  },
  {
    id: 'attendance-calculator',
    name: 'Attendance & Class Skipper Calculator',
    slug: 'attendance-calculator',
    description: 'Find out if you can skip classes or how many you need to attend to maintain your target attendance percentage.',
    category: 'student',
    keywords: ['attendance', 'bunk', 'skip class', 'attendance goal', 'percentage', 'classes to skip'],
    route: '/tools/student/attendance-calculator',
    icon: 'CalendarDays',
    featured: true
  },
  // Utility Tools
  {
    id: 'password-generator',
    name: 'Password Generator',
    slug: 'password-generator',
    description: 'Generate cryptographically secure passwords with custom lengths, characters, and strength meters.',
    category: 'utility',
    keywords: ['password', 'generator', 'secure', 'entropy', 'random', 'pin', 'credentials'],
    route: '/tools/utility/password-generator',
    icon: 'ShieldCheck',
    featured: true
  },
  {
    id: 'unit-converter',
    name: 'Unit Converter',
    slug: 'unit-converter',
    description: 'Fast, offline conversion between common units of Length, Weight, Temperature, Area, and Data Storage.',
    category: 'utility',
    keywords: ['converter', 'units', 'length', 'metric', 'imperial', 'bytes to gb', 'celsius to fahrenheit'],
    route: '/tools/utility/unit-converter',
    icon: 'Scale',
    featured: true
  },
  {
    id: 'date-difference-calculator',
    name: 'Date Difference & Age Calculator',
    slug: 'date-difference-calculator',
    description: 'Calculate precise duration between two dates (years, months, days) or calculate your exact current age.',
    category: 'utility',
    keywords: ['date', 'age', 'calculator', 'duration', 'days between', 'time difference', 'leap year'],
    route: '/tools/utility/date-difference-calculator',
    icon: 'Calendar',
    featured: false
  },
  {
    id: 'percentage-calculator',
    name: 'Percentage Calculator',
    slug: 'percentage-calculator',
    description: 'Quickly solve common percentage problems: X% of Y, percentage increase/decrease, and fractions.',
    category: 'utility',
    keywords: ['percentage', 'ratio', 'fraction', 'increase', 'decrease', 'math', 'discount'],
    route: '/tools/utility/percentage-calculator',
    icon: 'Percent',
    featured: true
  },
  // Text & Content Tools
  {
    id: 'word-counter',
    name: 'Word & Text Counter',
    slug: 'word-counter',
    description: 'Count words, characters, sentences, lines, paragraphs, estimate reading times, and analyze text readability scores.',
    category: 'text',
    keywords: ['word counter', 'character count', 'readability', 'syllables', 'sentences', 'paragraphs', 'flesch kincaid'],
    route: '/tools/text/word-counter',
    icon: 'Text',
    featured: true
  },
  {
    id: 'case-converter',
    name: 'Case Converter',
    slug: 'case-converter',
    description: 'Convert strings between UPPERCASE, lowercase, Title Case, Sentence Case, camelCase, snake_case, and slugify.',
    category: 'text',
    keywords: ['case converter', 'uppercase', 'lowercase', 'title case', 'sentence case', 'camelcase', 'snakecase'],
    route: '/tools/text/case-converter',
    icon: 'CaseSensitive',
    featured: false
  },
  {
    id: 'lorem-ipsum-generator',
    name: 'Lorem Ipsum Generator',
    slug: 'lorem-ipsum-generator',
    description: 'Generate custom paragraphs, sentences, or words of placeholder lorem ipsum text for layout mockups.',
    category: 'text',
    keywords: ['lorem ipsum', 'placeholder', 'dummy text', 'generator', 'layout text', 'lorem generator'],
    route: '/tools/text/lorem-ipsum-generator',
    icon: 'Sparkles',
    featured: false
  },
  // Color Tools
  {
    id: 'color-converter',
    name: 'Color Converter & Contrast Checker',
    slug: 'color-converter',
    description: 'Convert colors between HEX, RGB, HSL, and CMYK formats, and verify accessibility (WCAG contrast scores).',
    category: 'color',
    keywords: ['color', 'hex', 'rgb', 'hsl', 'cmyk', 'contrast checker', 'wcag', 'picker', 'palette'],
    route: '/tools/color/color-converter',
    icon: 'Palette',
    featured: true
  },
  // Image Tools
  {
    id: 'image-resizer',
    name: 'Image Converter & Resizer',
    slug: 'image-resizer',
    description: 'Resize, compress, and convert images (PNG, JPG, WebP) completely in your browser without server uploads.',
    category: 'image',
    keywords: ['image', 'compress', 'resize', 'convert', 'webp converter', 'png to jpg', 'client side resize'],
    route: '/tools/image/image-resizer',
    icon: 'Image',
    featured: true
  },
  // File Tools
  {
    id: 'csv-to-json-converter',
    name: 'CSV to JSON & JSON to CSV',
    slug: 'csv-to-json-converter',
    description: 'Parse comma-separated values (CSV) into structured JSON arrays, and export JSON lists back to clean CSV files.',
    category: 'file',
    keywords: ['csv', 'json', 'converter', 'csv to json', 'json to csv', 'excel import', 'spreadsheet'],
    route: '/tools/file/csv-to-json-converter',
    icon: 'FileSpreadsheet',
    featured: false
  },
  // Career Tools
  {
    id: 'roadmap-generator',
    name: 'Project Idea & Roadmap Generator',
    slug: 'roadmap-generator',
    description: 'Get tailored developer roadmaps and custom project ideas based on your technical stack of choice.',
    category: 'career',
    keywords: ['roadmap', 'developer roadmap', 'learning path', 'project ideas', 'resume helper', 'interview prep'],
    route: '/tools/career/roadmap-generator',
    icon: 'Map',
    featured: false
  }
];

export function getToolBySlug(slug) {
  return TOOLS.find(tool => tool.slug === slug);
}

export function getToolsByCategory(category) {
  return TOOLS.filter(tool => tool.category === category);
}

export function getRelatedTools(toolId, limit = 4) {
  const currentTool = TOOLS.find(t => t.id === toolId);
  if (!currentTool) return [];
  return TOOLS.filter(t => t.id !== toolId && t.category === currentTool.category).slice(0, limit);
}
