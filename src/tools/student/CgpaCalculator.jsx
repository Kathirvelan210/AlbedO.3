import React, { useState, useEffect } from 'react';
import { GraduationCap, Plus, Trash2, Calculator, Info, Check, RefreshCw } from 'lucide-react';
import ToolPageLayout from '../../components/ToolPageLayout';
import { TOOLS } from '../../data/registry';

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
      privacyNote="Grade structures, credits, and GPA scores are computed locally in your web browser environment. No university information or scores are uploaded."
      howItWorks="The GPA calculator performs a standard credit-weighted average. The grade points achieved are multiplied by their respective course credits to find the total points. This sum is then divided by the total sum of credit hours to yield your SGPA or CGPA."
      howToUse={[
        { title: "Select Mode", desc: "Choose between SGPA (Single Semester) or CGPA (Multi-semester cumulative) calculation." },
        { title: "Configure Scale", desc: "Choose a 10.0 scale system (common in India) or a 4.0 system (common in the US)." },
        { title: "Input Courses or Credits", desc: "Add rows for courses, enter credit weights, and select the grades you obtained." },
        { title: "View Final Score", desc: "The weighted points and credits totals update in real-time at the bottom of your sheet." }
      ]}
      examples={[
        { name: "Anna University Engineering GPA", desc: "Use the 10.0 scale, input credits (typically 3 or 4 per subject) along with letter grades like O, A+, A, etc., to find your term GPA." },
        { name: "US Credit Hours Calculation", desc: "Select the 4.0 scale, enter credit weights (e.g. 3.0 or 4.0 hours) along with grades (e.g., A-, B) to evaluate college transcript GPA." }
      ]}
      commonMistakes={[
        { title: "Incorrect Credit Allocations", desc: "Putting incorrect course weights. In a credit-weighted system, an 'O' grade in a 4-credit course counts twice as much as in a 2-credit course." },
        { title: "Non-Credit Subjects", desc: "Including audit courses or non-credit classes. These should be omitted as they do not affect GPA averages." },
        { title: "Ignoring Local Scale Variances", desc: "Some institutions use custom formulas (e.g., subtracting or adding points). Always cross-reference with your official college prospectus." }
      ]}
      faq={[
        { q: "How do I convert CGPA to percentage?", a: "Formulae vary widely. For Anna University/AICTE, a common formula is (CGPA - 0.75) * 10 or simply CGPA * 9.5. Check your specific university transcript back-page." },
        { q: "Can I enter decimal credits?", a: "Yes. Our credit inputs accept floating numbers like 1.5, 2.5, or 3.5 credits, handling vocational lab structures smoothly." }
      ]}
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
