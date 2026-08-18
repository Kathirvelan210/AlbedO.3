# AlbedO Forge

AlbedO Forge is a free, privacy-focused browser-based utility toolbox designed for developers, engineering students, creators, and daily digital tasks. 

## Key Philosophy

- **Utility First, Zero Friction**: No registrations, paywalls, or authentication popups. Open the tool and copy your output instantly.
- **Privacy by Default**: The majority of tools (including the QR Code Generator, JSON Formatter, Base64 Converter, and Image Resizer) process your inputs entirely within local browser memory using client-side JavaScript. Your files, text inputs, and keys are never transmitted to external servers.
- **Lightweight & Fast**: Optimized with route-based code-splitting and asset tree-shaking for extremely fast page loading, even on mobile devices.

## Core Utilities (18 Tools)

1. **QR Code Generator**: Generate customizable codes for URLs, Wi-Fi, vCards, locations, and more.
2. **JSON Formatter & Validator**: Format, validate, and minify JSON strings with inline syntax checks.
3. **GPA & CGPA Calculator**: Credit-weighted averages supporting standard 10.0, 4.0, and custom grading systems.
4. **Attendance Calculator**: Calculate class skipper safety margins and consecutive session targets.
5. **Password Generator**: High-entropy cryptographically secure password compiling.
6. **Base64 Converter**: ESM-compatible unicode safe Base64 encoder and decoder.
7. **UUID Generator**: Bulk compile version 4 unique identifiers.
8. **Unix Timestamp Converter**: Convert epochs to UTC, ISO-8601, and local dates.
9. **Word & Text Counter**: Evaluate words, lines, paragraphs, and reading times.
10. **Case Converter**: Toggle uppercase, lowercase, camelCase, snake_case, PascalCase, or slugify.
11. **Lorem Ipsum Generator**: Compile Latin dummy placeholder text with HTML wrappers.
12. **Color Converter & Contrast Checker**: Hex, RGB, HSL, CMYK conversions, and WCAG contrast check.
13. **Unit Converter**: Parallel conversions for Length, Weight, Temperature, and Data Storage.
14. **Date Difference & Age Calculator**: Compare dates and count down birthdays.
15. **Percentage Calculator**: Solve percentages, ratios, and differences.
16. **Image Resizer & Converter**: Resize, compress, and convert PNG, JPG, or WebP files locally.
17. **CSV ↔ JSON Converter**: Convert spreadsheets to JSON arrays and vice versa.
18. **Roadmap & Project Idea Generator**: Guides learning path subjects and project briefs.

## Tech Stack

- **Framework**: React, Vite, React Router DOM
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Deployment**: Cloudflare Workers Static Assets (with SPA redirection)
