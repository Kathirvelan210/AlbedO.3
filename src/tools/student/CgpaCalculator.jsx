import React, { useState, useEffect } from 'react';
import { GraduationCap, Plus, Trash2, Calculator, Info, Check, RefreshCw } from 'lucide-react';
import ToolPageLayout from '../../components/ToolPageLayout';
import { TOOLS } from '../../data/registry';
import { trackEvent } from '../../utils/analytics';

const SCALES = {
  scale10: {
    id: 'scale10',
    name: '10.0 Scale (e.g. Indian Universities)',
    grades: [
      { grade: 'O (Outstanding)', value: 10 },
      { grade: 'A+ (Excellent)', value: 9 },
      { grade: 'A (Very Good)', value: 8 },
      { grade: 'B+ (Good)', value: 7 },
      { grade: 'B (Above Average)', value: 6 },
      { grade: 'C (Average)', value: 5 },
      { grade: 'P (Pass)', value: 4 },
      { grade: 'F/R (Fail)', value: 0 }
    ]
  },
  scale4: {
    id: 'scale4',
    name: '4.0 Scale (e.g. US Colleges)',
    grades: [
      { grade: 'A / A+ (Excellent)', value: 4.0 },
      { grade: 'A- (Very Good)', value: 3.7 },
      { grade: 'B+ (Good)', value: 3.3 },
      { grade: 'B (Average)', value: 3.0 },
      { grade: 'B- (Below Average)', value: 2.7 },
      { grade: 'C+ (Fair)', value: 2.3 },
      { grade: 'C (Passing)', value: 2.0 },
      { grade: 'D (Poor)', value: 1.0 },
      { grade: 'F (Failure)', value: 0.0 }
    ]
  }
};

export default function CgpaCalculator() {
  const tool = TOOLS.find(t => t.id === 'cgpa-calculator');
  
  // Tabs: sgpa or cgpa
  const [calcMode, setCalcMode] = useState('sgpa');
  const [scaleType, setScaleType] = useState('scale10');
  
  // 1. SGPA State (Courses)
  const [courses, setCourses] = useState([
    { id: 1, name: 'Mathematics', credits: 4, gradeVal: 10 },
    { id: 2, name: 'Physics', credits: 3, gradeVal: 9 },
    { id: 3, name: 'Programming', credits: 4, gradeVal: 8 },
    { id: 4, name: 'Communication', credits: 2, gradeVal: 10 }
  ]);
  const [sgpaResult, setSgpaResult] = useState(null);

  // 2. CGPA State (Semesters)
  const [semesters, setSemesters] = useState([
    { id: 1, name: 'Semester 1', sgpa: 8.5, credits: 20 },
    { id: 2, name: 'Semester 2', sgpa: 8.9, credits: 22 },
    { id: 3, name: 'Semester 3', sgpa: 9.1, credits: 20 }
  ]);
  const [cgpaResult, setCgpaResult] = useState(null);

  // Calculate SGPA
  const calculateSgpa = () => {
    let totalGradePoints = 0;
    let totalCredits = 0;

    courses.forEach(c => {
      const cr = parseFloat(c.credits) || 0;
      const gVal = parseFloat(c.gradeVal) || 0;
      totalGradePoints += gVal * cr;
      totalCredits += cr;
    });

    if (totalCredits === 0) {
      setSgpaResult(0);
      return;
    }

    const calculatedSgpa = totalGradePoints / totalCredits;
    setSgpaResult(calculatedSgpa.toFixed(2));
  };

  // Calculate CGPA
  const calculateCgpa = () => {
    let weightedSgpa = 0;
    let totalCredits = 0;

    semesters.forEach(s => {
      const sg = parseFloat(s.sgpa) || 0;
      const cr = parseFloat(s.credits) || 0;
      weightedSgpa += sg * cr;
      totalCredits += cr;
    });

    if (totalCredits === 0) {
      setCgpaResult(0);
      return;
    }

    const calculatedCgpa = weightedSgpa / totalCredits;
    setCgpaResult(calculatedCgpa.toFixed(2));
  };

  // Recalculate values when lists change
  useEffect(() => {
    calculateSgpa();
  }, [courses]);

  useEffect(() => {
    calculateCgpa();
  }, [semesters]);

  const hasInteracted = useRef(false);
  useEffect(() => {
    if (!hasInteracted.current) {
      hasInteracted.current = true;
      return;
    }
    const timer = setTimeout(() => {
      trackEvent('tool_use', { tool_id: 'cgpa-calculator', action: 'calculate' });
    }, 2000); // 2s debounce to allow adding/deleting multiple courses/semesters
    return () => clearTimeout(timer);
  }, [courses, semesters]);

  // Course Helpers
  const addCourse = () => {
    const defaultGradeVal = SCALES[scaleType].grades[0].value;
    setCourses([
      ...courses,
      { id: Date.now(), name: `Course ${courses.length + 1}`, credits: 3, gradeVal: defaultGradeVal }
    ]);
  };

  const removeCourse = (id) => {
    if (courses.length <= 1) return;
    setCourses(courses.filter(c => c.id !== id));
  };

  const updateCourse = (id, field, val) => {
    setCourses(courses.map(c => {
      if (c.id === id) {
        return { ...c, [field]: val };
      }
      return c;
    }));
  };

  // Semester Helpers
  const addSemester = () => {
    setSemesters([
      ...semesters,
      { id: Date.now(), name: `Semester ${semesters.length + 1}`, sgpa: 8.0, credits: 20 }
    ]);
  };

  const removeSemester = (id) => {
    if (semesters.length <= 1) return;
    setSemesters(semesters.filter(s => s.id !== id));
  };

  const updateSemester = (id, field, val) => {
    setSemesters(semesters.map(s => {
      if (s.id === id) {
        return { ...s, [field]: val };
      }
      return s;
    }));
  };

  return (
    <ToolPageLayout
      tool={tool}
      intro="The AlbedO Forge GPA & CGPA Calculator is a powerful, offline-ready student utility designed to compute single-semester SGPA (Semester Grade Point Average) and aggregate cumulative CGPA (Cumulative Grade Point Average). Students across different schools, colleges, and international universities face varying grading policies. To simplify academic planning, this tool supports multiple grading scales, including the standard US 4.0 scale and the Indian 10.0 scale. Add custom course rows, define credit values, choose grades, and watch your aggregate statistics calculate instantly. It is the perfect helper for tracking your academic performance, planning semesters, and estimating target grades required for scholarships or graduation honors."
      explanation={{
        title: "How is CGPA Calculated?",
        content: "CGPA represents the cumulative grade point average across multiple semesters. It is calculated by dividing the total weighted grade points earned across all semesters by the total sum of credit hours attempted. GPA systems are weighted, meaning that a course with higher credit values (such as a 4-credit engineering course) has a larger impact on your average than a lower-credit course (such as a 1-credit lab). To calculate SGPA for a single semester: multiply each course's grade points by its credit value, sum these weighted points, and divide by the total semester credits. For CGPA, combine the weighted grade points of all semesters and divide by the total cumulative credits."
      }}
      privacyNote="This tool processes your input directly in your browser. Your data does not need to be uploaded to an AlbedO Forge server for the calculation/conversion. All grades, credit hours, and calculated averages remain stored solely in your local browser sandbox."
      howItWorks="The calculation uses a weighted average. Each grade corresponds to a numeric point (e.g., in a 10.0 scale, O=10, A+=9, etc.). The tool multiplies the grade points of each course by its credits, aggregates these values to get the Total Grade Points, and divides this sum by the Total Credits to yield the final GPA."
      howToUse={[
        { title: "Select Calculator Mode", desc: "Choose SGPA to calculate a single term's score, or CGPA to calculate cumulative scores across multiple semesters." },
        { title: "Choose Grading Scale", desc: "Toggle between the 10.0 scale (common in CBSE, Anna University, and other Indian systems) or the 4.0 scale (standard US university systems)." },
        { title: "Add Courses and Credits", desc: "Enter course names, input credit values (decimal or integer), and select the letter grades you received." },
        { title: "Review Live Output", desc: "Observe the aggregate credit totals, grade points, and final GPA update automatically in the summary banner." }
      ]}
      examples={[
        { name: "Anna University Engineering GPA", desc: "Use the 10.0 scale, input credits (typically 3 or 4 per subject) along with letter grades like O, A+, A, etc., to find your term GPA." },
        { name: "US University GPA", desc: "Select the 4.0 scale, enter credit weights (e.g., 3.0 or 4.0 hours) along with grades (A-, B+, C) to evaluate a college transcript GPA." },
        { name: "Scholarship Planning", desc: "Input your actual grades for completed courses, then test hypothetical grades for current classes to see if you will meet the minimum GPA requirements." }
      ]}
      commonMistakes={[
        { title: "Incorrect Credit Allocations", desc: "Putting incorrect course weights. In a credit-weighted system, an 'O' grade in a 4-credit course counts twice as much as in a 2-credit course." },
        { title: "Non-Credit Subjects", desc: "Including audit courses or non-credit classes. These should be omitted as they do not affect GPA averages." },
        { title: "Ignoring Local Scale Variances", desc: "Some institutions use custom formulas (e.g., subtracting or adding points). Always cross-reference with your official college prospectus." }
      ]}
      faq={[
        { q: "What is the difference between SGPA and CGPA?", a: "SGPA (Semester Grade Point Average) measures your performance in a single semester. CGPA (Cumulative Grade Point Average) is the combined average of all your SGPAs across all semesters attended so far." },
        { q: "How do I convert CGPA to a percentage?", a: "Conversion formulas depend on your institution. In many Indian universities under AICTE, a standard formula is (CGPA - 0.75) * 10. In others, it is simply CGPA * 9.5. Check the back of your official marksheet." },
        { q: "Can I enter decimal credits?", a: "Yes. The calculator accepts decimal values (e.g., 1.5, 3.5, or 4.5 credits) to support vocational labs, internships, and seminars." },
        { q: "How do I calculate CGPA if I only have SGPAs?", a: "To calculate CGPA using semester SGPAs, you must weight each semester's SGPA by the total credits taken in that semester, add the weighted points, and divide by the total cumulative credits." }
      ]}
      relatedTools={['attendance-calculator', 'roadmap-generator']}
    >
      <div className="space-y-6">
        
        {/* Toggle Mode and Scale Selector */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 dark:border-gray-800 pb-4">
          <div className="flex gap-2">
            <button
              onClick={() => setCalcMode('sgpa')}
              className={`px-4 py-2 text-xs font-semibold rounded-lg border transition-all ${
                calcMode === 'sgpa'
                  ? 'bg-blue-600 border-blue-600 text-white shadow-sm'
                  : 'bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-250 hover:bg-gray-50'
              }`}
            >
              SGPA (Semester GPA)
            </button>
            <button
              onClick={() => setCalcMode('cgpa')}
              className={`px-4 py-2 text-xs font-semibold rounded-lg border transition-all ${
                calcMode === 'cgpa'
                  ? 'bg-blue-600 border-blue-600 text-white shadow-sm'
                  : 'bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-250 hover:bg-gray-50'
              }`}
            >
              CGPA (Cumulative GPA)
            </button>
          </div>

          {/* Scale Selector */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">Grading Scale:</span>
            <select
              value={scaleType}
              onChange={(e) => {
                setScaleType(e.target.value);
                // Reset grades to match scale
                const defaultGrade = SCALES[e.target.value].grades[0].value;
                setCourses(courses.map(c => ({ ...c, gradeVal: defaultGrade })));
              }}
              className="input-field py-1 px-3 text-xs w-fit"
            >
              <option value="scale10">{SCALES.scale10.name}</option>
              <option value="scale4">{SCALES.scale4.name}</option>
            </select>
          </div>
        </div>

        {/* SGPA Calculator Interface */}
        {calcMode === 'sgpa' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm text-gray-900 dark:text-white font-mono">Courses & Term Grades</h3>
              <button
                onClick={addCourse}
                className="btn-secondary text-xs px-3 py-1.5 flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Add Course
              </button>
            </div>

            {/* Courses Rows */}
            <div className="space-y-2 max-h-[350px] overflow-y-auto pr-1">
              {courses.map((course, index) => (
                <div key={course.id} className="flex gap-2 items-center">
                  <span className="text-xs font-mono text-gray-400 w-6 text-center">{index + 1}</span>
                  <input
                    type="text"
                    value={course.name}
                    onChange={(e) => updateCourse(course.id, 'name', e.target.value)}
                    placeholder="Course Name"
                    className="input-field text-xs py-1.5 flex-grow"
                  />
                  <input
                    type="number"
                    min="0.5"
                    max="10"
                    step="0.5"
                    value={course.credits}
                    onChange={(e) => updateCourse(course.id, 'credits', parseFloat(e.target.value) || 0)}
                    placeholder="Credits"
                    className="input-field text-xs py-1.5 w-16 md:w-20 text-center"
                  />
                  
                  {/* Select grade points based on scale */}
                  <select
                    value={course.gradeVal}
                    onChange={(e) => updateCourse(course.id, 'gradeVal', parseFloat(e.target.value))}
                    className="input-field text-xs py-1.5 w-28 md:w-36"
                  >
                    {SCALES[scaleType].grades.map((gr) => (
                      <option key={gr.grade} value={gr.value}>
                        {gr.grade} ({gr.value} pts)
                      </option>
                    ))}
                  </select>
                  
                  <button
                    onClick={() => removeCourse(course.id)}
                    className="p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-lg shrink-0 transition-colors"
                    disabled={courses.length <= 1}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            {/* SGPA Result Summary */}
            <div className="mt-6 p-5 bg-blue-50/40 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900/30 rounded-xl flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="space-y-1 text-center md:text-left">
                <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">Semester Calculations</span>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Total Course Weights: <span className="font-bold text-gray-900 dark:text-white">{courses.reduce((sum, c) => sum + (parseFloat(c.credits) || 0), 0)} credits</span>
                </p>
              </div>
              <div className="text-center md:text-right">
                <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">Estimated SGPA</span>
                <p className="text-3xl font-black text-blue-600 dark:text-blue-400 font-mono tracking-tight mt-0.5">
                  {sgpaResult || '0.00'}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* CGPA Calculator Interface */}
        {calcMode === 'cgpa' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm text-gray-900 dark:text-white font-mono">Semesters Aggregate</h3>
              <button
                onClick={addSemester}
                className="btn-secondary text-xs px-3 py-1.5 flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Add Semester
              </button>
            </div>

            {/* Semesters Rows */}
            <div className="space-y-2 max-h-[350px] overflow-y-auto pr-1">
              {semesters.map((sem, index) => (
                <div key={sem.id} className="flex gap-3 items-center">
                  <span className="text-xs font-mono text-gray-400 w-6 text-center">{index + 1}</span>
                  <input
                    type="text"
                    value={sem.name}
                    onChange={(e) => updateSemester(sem.id, 'name', e.target.value)}
                    placeholder="Semester Name"
                    className="input-field text-xs py-1.5 flex-grow"
                  />
                  <div className="flex items-center gap-1.5">
                    <label className="text-[10px] uppercase font-mono text-gray-400 shrink-0">SGPA</label>
                    <input
                      type="number"
                      min="0"
                      max={scaleType === 'scale10' ? 10 : 4}
                      step="0.01"
                      value={sem.sgpa}
                      onChange={(e) => updateSemester(sem.id, 'sgpa', parseFloat(e.target.value) || 0)}
                      placeholder="SGPA"
                      className="input-field text-xs py-1.5 w-20 text-center"
                    />
                  </div>
                  <div className="flex items-center gap-1.5">
                    <label className="text-[10px] uppercase font-mono text-gray-400 shrink-0">Credits</label>
                    <input
                      type="number"
                      min="1"
                      max="40"
                      value={sem.credits}
                      onChange={(e) => updateSemester(sem.id, 'credits', parseInt(e.target.value, 10) || 0)}
                      placeholder="Credits"
                      className="input-field text-xs py-1.5 w-20 text-center"
                    />
                  </div>
                  <button
                    onClick={() => removeSemester(sem.id)}
                    className="p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-lg shrink-0 transition-colors"
                    disabled={semesters.length <= 1}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            {/* CGPA Result Summary */}
            <div className="mt-6 p-5 bg-blue-50/40 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900/30 rounded-xl flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="space-y-1 text-center md:text-left">
                <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">Cumulative Calculations</span>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Total Semester Credits: <span className="font-bold text-gray-900 dark:text-white">{semesters.reduce((sum, s) => sum + (parseInt(s.credits, 10) || 0), 0)} credits</span>
                </p>
              </div>
              <div className="text-center md:text-right">
                <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">Cumulative CGPA</span>
                <p className="text-3xl font-black text-blue-600 dark:text-blue-400 font-mono tracking-tight mt-0.5">
                  {cgpaResult || '0.00'}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Institution Variance Notice */}
        <div className="p-4 rounded-lg bg-gray-150/40 dark:bg-gray-900/40 text-gray-500 dark:text-gray-450 border border-gray-200 dark:border-gray-800 text-xs flex gap-2">
          <Info className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <span className="font-bold">Important Disclaimer:</span> GPA calculation formulas, grading scales, and rounding thresholds differ significantly across colleges and boards. This tool uses the standard credit-weighted average. Cross-examine results with your administrative handbook for absolute certification.
          </p>
        </div>

      </div>
    </ToolPageLayout>
  );
}
