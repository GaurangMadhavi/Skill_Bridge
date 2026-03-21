import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import useSkillBridgeStore from '../store/useSkillBridgeStore';
import PathwayTimeline from '../components/pathway/PathwayTimeline';
import CoachChat from '../components/coach/CoachChat';
import ProgressDashboard from '../components/progress/ProgressDashboard';
import { getProgress, FEATURES } from '../api/skillbridge';

export default function PathwayPage() {
  const navigate = useNavigate();
  const {
    modules, readinessScore, allTracks, selectedTrack,
    setProgressSummary,
  } = useSkillBridgeStore();

  // Use track-specific modules if available, otherwise fall back to v1 modules
  const activeModules = allTracks ? (allTracks[selectedTrack] || modules) : modules;
  const activeTimeline = allTracks ? allTracks[`${selectedTrack}_timeline`] : null;

  const totalDays = activeModules.reduce((sum, m) => sum + m.duration_days, 0);
  const totalWeeks = activeTimeline?.total_weeks || Math.ceil(totalDays / 5);
  const domains = [...new Set(activeModules.map((m) => m.domain))];

  const DOMAIN_COLORS = {
    Python: { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' },
    'Data Engineering': { bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200' },
    DevOps: { bg: 'bg-orange-50', text: 'text-orange-700', border: 'border-orange-200' },
    Communication: { bg: 'bg-teal-50', text: 'text-teal-700', border: 'border-teal-200' },
  };
  const DEFAULT_DOMAIN_COLOR = { bg: 'bg-surface', text: 'text-text-muted', border: 'border-border' };

  const TRACK_LABELS = { simple: 'Scenic Route', medium: 'Steady Climb', hard: 'Full Sprint' };

  // Load progress from localStorage on mount
  useEffect(() => {
    if (FEATURES.PROGRESS) {
      getProgress('local-user', 'pathway-1').then((summary) => {
        if (summary) setProgressSummary(summary);
      });
    }
  }, [setProgressSummary]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Page Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-8"
      >
        <h1
          className="text-3xl sm:text-4xl font-semibold text-text-base mb-3"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Your Learning Pathway
        </h1>
        <p className="text-text-muted max-w-lg mx-auto">
          A carefully sequenced roadmap to take you from where you are to full
          role readiness. Every module is here for a reason.
        </p>

        {/* Track badge + switch link */}
        {allTracks && FEATURES.TRACK_SELECTOR && (
          <div className="flex items-center justify-center gap-3 mt-3">
            <span className="text-xs font-semibold text-text-hint bg-surface px-3 py-1 rounded-full border border-border/50">
              {TRACK_LABELS[selectedTrack] || 'Medium'} track — {totalWeeks} weeks
            </span>
            <button
              onClick={() => navigate('/tracks')}
              className="text-xs text-primary hover:underline cursor-pointer"
            >
              Switch track
            </button>
          </div>
        )}
      </motion.div>

      {/* Progress Dashboard */}
      {FEATURES.PROGRESS && <ProgressDashboard />}

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Main Timeline */}
        <div className="flex-1 min-w-0">
          {activeModules.length > 0 ? (
            <PathwayTimeline modules={activeModules} />
          ) : (
            <div className="text-center py-16">
              <p className="text-text-hint text-lg">No pathway data yet.</p>
              <p className="text-text-hint text-sm mt-2">
                Complete the upload and gap analysis steps first.
              </p>
            </div>
          )}
        </div>

        {/* Progress Summary Sidebar (desktop) */}
        <motion.aside
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="lg:w-72 shrink-0"
        >
          <div
            className="sticky top-20 bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-border/50"
            style={{ boxShadow: 'var(--shadow-card)' }}
          >
            <h3
              className="text-sm font-semibold text-text-muted uppercase tracking-wider mb-4"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Progress Summary
            </h3>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-text-muted">Total Modules</span>
                <span className="text-lg font-bold text-text-base">{activeModules.length}</span>
              </div>

              <div className="h-px bg-border/50" aria-hidden="true" />

              <div className="flex items-center justify-between">
                <span className="text-sm text-text-muted">Estimated Time</span>
                <span className="text-lg font-bold text-text-base">{totalWeeks} weeks</span>
              </div>

              <div className="h-px bg-border/50" aria-hidden="true" />

              <div>
                <span className="text-sm text-text-muted block mb-2">Domains Covered</span>
                <div className="flex flex-wrap gap-1.5">
                  {domains.map((d) => {
                    const style = DOMAIN_COLORS[d] || DEFAULT_DOMAIN_COLOR;
                    return (
                      <span
                        key={d}
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium border ${style.bg} ${style.text} ${style.border}`}
                      >
                        {d}
                      </span>
                    );
                  })}
                </div>
              </div>

              <div className="h-px bg-border/50" aria-hidden="true" />

              <div className="flex items-center justify-between">
                <span className="text-sm text-text-muted">After Completion</span>
                <span className="text-lg font-bold text-success">100%</span>
              </div>

              <div className="bg-border/30 rounded-full h-2 overflow-hidden">
                <motion.div
                  initial={{ width: `${readinessScore || 0}%` }}
                  animate={{ width: '100%' }}
                  transition={{ duration: 2, delay: 0.5, ease: 'easeOut' }}
                  className="h-full rounded-full bg-gradient-to-r from-accent via-success to-success"
                />
              </div>
              <p className="text-[10px] text-text-hint text-center">
                {readinessScore || 0}% now → 100% after pathway
              </p>

              {/* Completion estimate */}
              {activeTimeline?.completion_date_estimate && (
                <>
                  <div className="h-px bg-border/50" aria-hidden="true" />
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-text-muted">Target Date</span>
                    <span className="text-xs font-semibold text-primary">{activeTimeline.completion_date_estimate}</span>
                  </div>
                </>
              )}
            </div>
          </div>
        </motion.aside>
      </div>

      {/* Coach Chat Widget */}
      <CoachChat agentMode={true} />
    </div>
  );
}
