import React, { useState, useEffect, useRef } from 'react';
import { Map, Lightbulb, Compass, Award, Clipboard, ChevronRight } from 'lucide-react';
import ToolPageLayout from '../../components/ToolPageLayout';
import { TOOLS } from '../../data/registry';
import { trackEvent } from '../../utils/analytics';

const ROADMAPS = {
  frontend: {
    title: 'Frontend Developer Learning Path',
    duration: '6-8 Months',
    steps: [
      { name: 'HTML & CSS Fundamentals', desc: 'Semantic tags, forms, flexbox, CSS Grid, responsiveness, media queries.' },
      { name: 'Modern JavaScript (ES6+)', desc: 'DOM manipulation, promises, async/await, closures, fetch API, storage APIs.' },
      { name: 'React Framework Foundations', desc: 'Vite setups, components, state hooks, props, context mapping, routing basics.' },
      { name: 'Tailwind CSS & Styling', desc: 'Utility configuration, responsive templates, layout grids, components frameworks.' },
      { name: 'State Management & Async APIs', desc: 'Custom hooks, query managers, asynchronous state tracking, clean forms.' },
      { name: 'Build Tools & Git VCs', desc: 'NPM, Vite bundles, git branching, pull request workflows, GitHub deployment.' }
    ]
  },
  backend: {
    title: 'Backend Developer Learning Path',
    duration: '8-10 Months',
    steps: [
      { name: 'Programming Languages', desc: 'Master JavaScript (Node.js), Python (Django/FastAPI), or Java (Spring Boot).' },
      { name: 'API Specifications & REST', desc: 'HTTP methods, status codes, query strings, headers, body JSON schemas.' },
      { name: 'Relational Databases (SQL)', desc: 'PostgreSQL or MySQL tables schemas, indices, joins, query optimizations.' },
      { name: 'NoSQL Databases (Key-Value)', desc: 'MongoDB collections, Redis caching grids, document schemas.' },
      { name: 'Auth & Session Handling', desc: 'JWT signatures, cookies, password crypt hashing, CORS, CORS filters.' },
      { name: 'Containerization & Docker', desc: 'Dockerfile compilation, docker-compose orchestration, container networking.' }
    ]
  },
  devops: {
    title: 'DevOps & Site Reliability Path',
    duration: '10-12 Months',
    steps: [
      { name: 'Linux OS & Shell Scripting', desc: 'Bash command tools, SSH, cron jobs, file systems, permissions management.' },
      { name: 'Git & CI/CD Pipelines', desc: 'GitHub Actions, GitLab runners, compiler triggers, automated tests checks.' },
      { name: 'Cloud Provider Hosting', desc: 'AWS, Google Cloud, or Azure compute nodes, VPC configurations, IAM keys.' },
      { name: 'Infrastructure as Code (IaC)', desc: 'Terraform modules configurations, declarative cloud setups.' },
      { name: 'Containers Orchestration', desc: 'Kubernetes nodes, services, pods configs, ingress routes.' }
    ]
  }
};

const PROJECT_IDEAS = {
  react: {
    simple: [
      { title: 'Personal Kanban Dashboard', desc: 'A drag-and-drop workflow planner with columns (To Do, In Progress, Done) saving cards to localstorage.', stack: 'React, Tailwind CSS, Lucide icons', goal: 'State hooks, event drag drop arrays modification, list filtering.' },
      { title: 'Currency Conversion Hub', desc: 'Input currency value conversions parsing public exchange rates endpoints in real-time.', stack: 'React, fetch API, Tailwind', goal: 'HTTP API requests, state syncs, loading and error indicators.' }
    ],
    challenging: [
      { title: 'Browser Offline Code Sandbox', desc: 'An interactive HTML/CSS/JS compiler drawing code edits to live preview iframe nodes.', stack: 'React, iframe manipulation, Tailwind CSS', goal: 'Handling text area keystrokes, sandboxed iframes, custom file loaders.' },
      { title: 'Custom Markdown Editor & Previewer', desc: 'A dual-pane markdown compiler translating markdown text syntax to semantic HTML elements on the fly.', stack: 'React, marked parser, CSS styling modules', goal: 'Input throttling, custom marked styling layouts, code syntax highlighting.' }
    ]
  },
  python: {
    simple: [
      { title: 'Directory Duplicate Files Wipe', desc: 'A CLI program scanning directories for duplicate files matching hash checksums (MD5).', stack: 'Python OS module, hashlib, argparse', goal: 'File system traversal, duplicate detections using checksum hash maps.' }
    ],
    challenging: [
      { title: 'Log File Analyzer & Alert System', desc: 'A backend parser reading massive server log entries, flagging anomalies, and printing report summaries.', stack: 'Python, Regex modules, custom CLI', goal: 'Large files streaming, regex parsing, CLI visual summaries.' }
    ]
  }
};

export default function RoadmapGenerator() {
  const tool = TOOLS.find(t => t.id === 'roadmap-generator');

  // Mode: roadmap vs projects
  const [mode, setMode] = useState('roadmap');
  
  // Roadmap variables
  const [role, setRole] = useState('frontend');
  const [activeRoadmap, setActiveRoadmap] = useState(ROADMAPS.frontend);

  // Project variables
  const [tech, setTech] = useState('react');
  const [complexity, setComplexity] = useState('simple');
  const [projectsList, setProjectsList] = useState([]);

  // Copy helper
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setActiveRoadmap(ROADMAPS[role] || ROADMAPS.frontend);
  }, [role]);

  const compileProjects = () => {
    const list = PROJECT_IDEAS[tech]?.[complexity] || [];
    setProjectsList(list);
  };

  useEffect(() => {
    compileProjects();
  }, [tech, complexity]);

  const lastTrackedInput = useRef('');
  useEffect(() => {
    lastTrackedInput.current = mode === 'roadmap' ? role : `${tech}-${complexity}`;
  }, []);

  useEffect(() => {
    const inputString = mode === 'roadmap' ? role : `${tech}-${complexity}`;
    if (inputString === lastTrackedInput.current) return;

    const timer = setTimeout(() => {
      trackEvent('tool_use', { tool_id: 'roadmap-generator', action: mode, selection: inputString });
      lastTrackedInput.current = inputString;
    }, 1500); // 1.5s debounce
    return () => clearTimeout(timer);
  }, [role, tech, complexity, mode]);

  const handleCopy = () => {
    trackEvent('copy', { tool_id: 'roadmap-generator', action: 'copy', mode });
    let copyText = '';
    if (mode === 'roadmap') {
      copyText = `${activeRoadmap.title} (Duration: ${activeRoadmap.duration})\n` + 
        activeRoadmap.steps.map((s, idx) => `${idx + 1}. ${s.name}: ${s.desc}`).join('\n');
    } else {
      copyText = `Project Ideas (${tech} - ${complexity}):\n` + 
        projectsList.map((p, idx) => `${idx + 1}. ${p.title}\nStack: ${p.stack}\nDetails: ${p.desc}\nObjective: ${p.goal}`).join('\n\n');
    }
    navigator.clipboard.writeText(copyText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <ToolPageLayout
      tool={tool}
      intro="The AlbedO Forge Project Idea & Roadmap Generator is an interactive planning utility designed to guide self-taught developers, engineering students, and career changers. Establishing a structured learning path is one of the hardest challenges when learning to code. This tool solves this by providing curated, step-by-step career roadmaps for Frontend, Backend, and DevOps disciplines, estimating total duration, and outlining core concepts. Additionally, the tool features a project generator that delivers complete coding briefs (simple and challenging) for React and Python stack configurations, detailing features, recommended tech stacks, and primary learning goals. Use it to map your syllabus, build a portfolio, and transition into professional engineering roles."
      explanation={{
        title: "How to Navigate Developer Roadmaps and Portfolios",
        content: "Modern software development is vast, and attempting to learn everything at once leads to cognitive overload. A roadmap operates by decomposing complex technical roles into distinct skill blocks: markup/styling, logic, packages/frameworks, tooling, and systems deployment. To make the roadmap actionable, you should build hands-on projects at each milestone. When choosing portfolio projects, developers should aim for a mix of simple starter projects (to cement core API controls) and complex, challenging applications (to learn system architecture, data flow state synchronization, error handling, and asynchronous API communication). This combination demonstrates both foundational skills and system-level engineering capabilities."
      }}
      privacyNote="This tool processes your input directly in your browser. Your data does not need to be uploaded to an AlbedO Forge server for the calculation/conversion. All roadmaps and project outlines are rendered locally from browser-side templates."
      howItWorks="This utility stores static data models for curriculum steps and project definitions. It uses client-side state hooks to switch between different lists (Frontend, Backend, DevOps roadmaps or React/Python projects) based on your selected dropdown values, compiling text fields dynamically for copying or inspection."
      howToUse={[
        { title: "Select Mode", desc: "Toggle between 'Developer Roadmap Planner' to view curriculum tracks or 'Project Idea Generator' to browse portfolio briefs." },
        { title: "Apply Target Filters", desc: "Select roles (Frontend, Backend, DevOps) for curriculum steps, or choose technology stack and complexity (Simple, Challenging) for project briefs." },
        { title: "Follow Milestones", desc: "Review duration projections, study step-by-step learning modules, and understand primary learning objectives." },
        { title: "Copy Briefs", desc: "Click the 'Copy' buttons to copy the full formatted text outlines directly to your notes or local workspaces." }
      ]}
      examples={[
        { name: "6-Month Frontend Plan", desc: "Select Frontend Developer and review the step-by-step track mapping HTML, CSS, JavaScript, React, Tailwind CSS, and version control tools." },
        { name: "React Portfolio Generation", desc: "Toggle to Project Ideas, select React and Challenging complexity to get detailed guidelines for building a sandboxed offline compiler or markdown editor." },
        { name: "DevOps Orchestration Guide", desc: "Browse the DevOps Roadmap to map out concepts like containerization (Docker), orchestration (Kubernetes), CI/CD pipelines, and cloud computing providers." }
      ]}
      commonMistakes={[
        { title: "Treating roadmaps as rules", desc: "Trying to learn everything at once. Use roadmaps as a flexible outline rather than strict sequential steps." }
      ]}
      faq={[
        { q: "Are these roadmaps accredited?", a: "No. These outlines represent standard modern developer setups curated by professional engineers. They serve as reference paths rather than university degree structures." },
        { q: "Can I customize the roadmaps?", a: "Currently, the roadmaps display pre-configured industry tracks. You can copy the text to your local notes to customize the roadmap, add specific tasks, or edit modules." },
        { q: "What complexity level should I choose?", a: "If you are a beginner, start with 'Simple / Starter' projects to build confidence. If you want to build projects for your portfolio or job applications, choose 'Challenging' to show deep system knowledge." },
        { q: "Is this tool AI-powered?", a: "No, these plans and project briefs are written by experienced software engineers to ensure high-quality, practical learning goals, avoiding hallucinated recommendations." }
      ]}
      relatedTools={['cgpa-calculator', 'attendance-calculator']}
    >
      <div className="space-y-6">
        
        {/* Toggle Mode Controls */}
        <div className="flex gap-2 border-b border-gray-100 dark:border-gray-800 pb-4">
          <button
            onClick={() => setMode('roadmap')}
            className={`px-4 py-2 text-xs font-semibold rounded-lg border transition-all ${
              mode === 'roadmap'
                ? 'bg-blue-600 border-blue-600 text-white shadow-sm'
                : 'bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-250 hover:bg-gray-50'
            }`}
          >
            Developer Roadmap Planner
          </button>
          <button
            onClick={() => setMode('projects')}
            className={`px-4 py-2 text-xs font-semibold rounded-lg border transition-all ${
              mode === 'projects'
                ? 'bg-blue-600 border-blue-600 text-white shadow-sm'
                : 'bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-250 hover:bg-gray-50'
            }`}
          >
            Project Idea Generator
          </button>
        </div>

        {/* Section A: Roadmap Planner */}
        {mode === 'roadmap' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-gray-500">Target Role:</span>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="input-field py-1 px-3 text-xs w-44"
                >
                  <option value="frontend">Frontend Developer</option>
                  <option value="backend">Backend Developer</option>
                  <option value="devops">DevOps SRE</option>
                </select>
              </div>
              
              <button
                onClick={handleCopy}
                className="btn-secondary text-xs py-1.5 px-3"
              >
                {copied ? 'Copied' : 'Copy Learning Path'}
              </button>
            </div>

            {/* Path Outline */}
            <div className="bg-gray-50 dark:bg-gray-950 p-6 rounded-xl border border-gray-200 dark:border-gray-850 space-y-6">
              <div className="flex justify-between items-center border-b border-gray-200 dark:border-gray-900 pb-3">
                <h3 className="font-extrabold text-base text-gray-900 dark:text-white font-mono">{activeRoadmap.title}</h3>
                <span className="text-xs font-semibold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/20 px-2.5 py-1 rounded-md">
                  Est: {activeRoadmap.duration}
                </span>
              </div>

              {/* Steps Timeline */}
              <div className="space-y-4 relative pl-4 border-l-2 border-blue-500/20">
                {activeRoadmap.steps.map((step, idx) => (
                  <div key={idx} className="relative space-y-1">
                    {/* Circle bullet */}
                    <div className="absolute -left-[23px] top-1 w-3 h-3 rounded-full bg-blue-500 border-2 border-white dark:border-gray-950"></div>
                    <h4 className="text-xs font-bold text-gray-950 dark:text-white flex items-center gap-1.5">
                      {idx + 1}. {step.name}
                    </h4>
                    <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">{step.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Section B: Project Ideas */}
        {mode === 'projects' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-gray-500">Tech Stack:</span>
                  <select
                    value={tech}
                    onChange={(e) => setTech(e.target.value)}
                    className="input-field py-1 px-3 text-xs w-36"
                  >
                    <option value="react">React Core</option>
                    <option value="python">Python CLI</option>
                  </select>
                </div>
                
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-gray-500">Complexity:</span>
                  <select
                    value={complexity}
                    onChange={(e) => setComplexity(e.target.value)}
                    className="input-field py-1 px-3 text-xs w-36"
                  >
                    <option value="simple">Simple / Starter</option>
                    <option value="challenging">Challenging</option>
                  </select>
                </div>
              </div>

              <button
                onClick={handleCopy}
                className="btn-secondary text-xs py-1.5 px-3"
              >
                {copied ? 'Copied' : 'Copy Project Briefs'}
              </button>
            </div>

            {/* Project List Rendering */}
            <div className="space-y-4">
              {projectsList.map((proj, idx) => (
                <div key={idx} className="bg-gray-50 dark:bg-gray-950 p-5 rounded-xl border border-gray-200 dark:border-gray-850 space-y-2">
                  <h4 className="font-extrabold text-sm text-gray-950 dark:text-white font-mono flex items-center gap-2">
                    <span className="w-1.5 h-4.5 bg-blue-500 rounded-full"></span>
                    {proj.title}
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs pt-2">
                    <div className="md:col-span-2 space-y-1">
                      <span className="text-[10px] text-gray-400 font-bold uppercase block">Feature Scope</span>
                      <p className="text-gray-550 dark:text-gray-400 leading-relaxed">{proj.desc}</p>
                    </div>
                    <div className="space-y-2">
                      <div>
                        <span className="text-[10px] text-gray-400 font-bold uppercase block">Recommended Stack</span>
                        <p className="font-mono text-[10px] text-blue-600 dark:text-blue-400">{proj.stack}</p>
                      </div>
                      <div>
                        <span className="text-[10px] text-gray-400 font-bold uppercase block">Primary Learning Objective</span>
                        <p className="text-gray-550 dark:text-gray-405 leading-relaxed">{proj.goal}</p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Placing Disclaimer */}
        <div className="p-4 rounded-lg bg-gray-150/40 dark:bg-gray-900/40 text-gray-500 dark:text-gray-450 border border-gray-250 dark:border-gray-800 text-xs">
          <p className="leading-relaxed">
            <span className="font-bold">Growth Disclaimer:</span> Career roadmaps, durations, and project suggestions compiled on AlbedO Forge serve as educational indicators. We make no guarantee of placements, employment opportunities, salary tiers, or certification verification.
          </p>
        </div>

      </div>
    </ToolPageLayout>
  );
}
