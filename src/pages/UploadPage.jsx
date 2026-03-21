import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios'; // Ensure axios is installed
import FileDropzone from '../components/upload/FileDropzone';
import useSkillBridgeStore from '../store/useSkillBridgeStore';
import { parseDocuments, analyzeGap } from '../api/skillbridge';

const LOADING_STEPS = [
  'Extracting skills from resume...',
  'Identifying target role...', // Added step
  'Calculating skill gap...',
];

export default function UploadPage() {
  const navigate = useNavigate();
  const {
    resumeFile, setResumeFile, resumeText, setResumeText, clearResume,
    jdFile, setJdFile, jdText, setJdText, clearJd,
    setParsedData, setGapData,
    isLoading, setLoading,
  } = useSkillBridgeStore();

  const [currentLoadingIndex, setCurrentLoadingIndex] = useState(0);

  const readFileAsText = (file) =>
    new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target.result);
      reader.readAsText(file);
    });

  const handleAnalyze = async () => {
    if ((!resumeFile && !resumeText.trim()) || (!jdFile && !jdText.trim())) return;

    try {
      setLoading(true, LOADING_STEPS[0]);
      setCurrentLoadingIndex(0);

      // 1. Text Extraction
      let rText = resumeText || await readFileAsText(resumeFile);
      let jText = jdText || await readFileAsText(jdFile);
      if (resumeFile && !resumeText) setResumeText(rText);
      if (jdFile && !jdText) setJdText(jText);

      // 2. Parse Documents
      const parseResult = await parseDocuments(rText, jText);
      setParsedData(parseResult);

      // 3. Role Detection & Backend Sync
      setCurrentLoadingIndex(1);
      const roleWeights = {
        "Web Designing": ["html", "css", "figma", "ui/ux", "tailwind"],
        "Frontend Developer": ["react", "vue", "javascript", "typescript"],
        "Java Developer": ["java", "spring boot", "hibernate", "maven"],
        "Data Science": ["python", "pandas", "machine learning", "numpy"],
        "Cloud Architect": ["aws", "azure", "gcp", "docker", "kubernetes"]
      };

      let detectedRole = "Software Engineer"; 
      let maxMatch = 0;
      Object.entries(roleWeights).forEach(([role, keywords]) => {
        const matches = keywords.filter(kw => jText.toLowerCase().includes(kw)).length;
        if (matches > maxMatch) { maxMatch = matches; detectedRole = role; }
      });

      const userEmail = localStorage.getItem("userEmail");
      if (userEmail) {
        await axios.post('http://localhost:8000/api/save-user-role', {
          email: userEmail,
          role: detectedRole
        });
      }

      // 4. Gap Analysis
      setCurrentLoadingIndex(2);
      const gapResult = await analyzeGap(parseResult.skills_resume, parseResult.skills_jd);
      setGapData(gapResult);

      setLoading(false);
      navigate('/gap');
    } catch (err) {
      console.error('Analysis failed:', err);
      setLoading(false);
    }
  };

  const canAnalyze = (resumeFile || resumeText.trim()) && (jdFile || jdText.trim());

 return (
    <div className="relative">
      {/* Loading Overlay */}
      <AnimatePresence>
        {isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-cream/95 backdrop-blur-sm"
          >
            <div className="text-center max-w-md mx-auto px-4">
              {/* Animated spinner */}
              <div className="mb-8">
                <svg className="mx-auto animate-spin" width="48" height="48" viewBox="0 0 48 48" fill="none" aria-hidden="true">
                  <circle cx="24" cy="24" r="20" stroke="#FFD9B5" strokeWidth="4" />
                  <path d="M44 24a20 20 0 00-20-20" stroke="#EA580C" strokeWidth="4" strokeLinecap="round" />
                </svg>
              </div>

              <div className="space-y-3">
                {LOADING_STEPS.map((step, i) => (
                  <motion.div
                    key={step}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.2 }}
                    className="flex items-center gap-3 text-left"
                  >
                    {i < currentLoadingIndex ? (
                      <span className="text-success font-bold text-lg">✓</span>
                    ) : i === currentLoadingIndex ? (
                      <span className="text-primary animate-pulse text-lg">⟳</span>
                    ) : (
                      <span className="text-text-hint text-lg">○</span>
                    )}
                    <span
                      className={`text-sm ${
                        i <= currentLoadingIndex ? 'text-text-base' : 'text-text-hint'
                      }`}
                      style={{ fontFamily: 'var(--font-mono)' }}
                    >
                      {step}
                    </span>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Page Content */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12"
      >
        <div className="text-center mb-10">
          <h1
            className="text-3xl sm:text-4xl font-semibold text-text-base mb-3"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Let's find your starting point
          </h1>
          <p className="text-text-muted max-w-lg mx-auto">
            Upload your resume and the target job description. We'll read both
            and identify exactly where the gaps are.
          </p>
        </div>

        {/* Dropzones */}
        <div className="flex flex-col md:flex-row gap-6 mb-8">
          <FileDropzone
            label="Your resume"
            accept=".pdf,.docx"
            file={resumeFile}
            onFileSelect={(f) => setResumeFile(f)}
            onClear={clearResume}
          />
          <FileDropzone
            label="Target job description"
            accept=".pdf,.docx,.txt"
            file={jdFile}
            onFileSelect={(f) => setJdFile(f)}
            onClear={clearJd}
          />
        </div>

        {/* Paste fallback */}
        <div className="flex flex-col md:flex-row gap-6 mb-10">
          <div className="flex-1">
            <label
              htmlFor="resume-paste"
              className="block text-xs font-medium text-text-hint mb-1.5"
            >
              Or paste resume text directly
            </label>
            <textarea
              id="resume-paste"
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
              rows={4}
              placeholder="Paste your resume content here..."
              className="w-full px-4 py-3 rounded-xl border border-border bg-white/70 text-sm text-text-base placeholder-text-hint resize-none focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
            />
          </div>
          <div className="flex-1">
            <label
              htmlFor="jd-paste"
              className="block text-xs font-medium text-text-hint mb-1.5"
            >
              Or paste job description directly
            </label>
            <textarea
              id="jd-paste"
              value={jdText}
              onChange={(e) => setJdText(e.target.value)}
              rows={4}
              placeholder="Paste the job description here..."
              className="w-full px-4 py-3 rounded-xl border border-border bg-white/70 text-sm text-text-base placeholder-text-hint resize-none focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
            />
          </div>
        </div>

        {/* CTA */}
        <div className="text-center">
          <button
            id="btn-analyze"
            onClick={handleAnalyze}
            disabled={!canAnalyze || isLoading}
            className={`inline-flex items-center gap-2 px-8 py-4 rounded-xl text-lg font-medium transition-all duration-300 ${
              canAnalyze
                ? 'bg-primary text-white shadow-lg hover:bg-primary-dark hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0 cursor-pointer'
                : 'bg-border text-text-hint cursor-not-allowed'
            }`}
          >
            Analyze my gap
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </button>
          {!canAnalyze && (
            <p className="text-xs text-text-hint mt-3">
              Upload or paste both a resume and a job description to continue.
            </p>
          )}
        </div>
      </motion.div>
    </div>
  );
}