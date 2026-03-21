import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useSkillBridgeStore from '../../store/useSkillBridgeStore';

const DOMAIN_BAR_COLORS = {
  Python: 'bg-blue-500',
  'Data Engineering': 'bg-purple-500',
  DevOps: 'bg-orange-500',
  Communication: 'bg-teal-500',
};

/**
 * Collapsible progress dashboard shown at the top of the pathway page.
 */
export default function ProgressDashboard() {
  const [isExpanded, setIsExpanded] = useState(false);
  const { progressSummary } = useSkillBridgeStore();

  if (!progressSummary) return null;

  const {
    overall_pct, completed_modules, total_modules,
    on_track, days_ahead_or_behind, streak_days,
    projected_completion_date, domain_progress, coach_nudge,
  } = progressSummary;

  const pctColor = overall_pct >= 70 ? 'text-success' : overall_pct >= 30 ? 'text-accent' : 'text-primary';
  const trackStatusText = on_track
    ? `${days_ahead_or_behind > 0 ? `${days_ahead_or_behind} days ahead` : 'On track'}`
    : `${Math.abs(days_ahead_or_behind)} days behind`;
  const trackStatusColor = on_track ? 'text-success' : 'text-primary';

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white/80 backdrop-blur-sm rounded-2xl border border-border/50 mb-8 overflow-hidden"
      style={{ boxShadow: 'var(--shadow-card)' }}
    >
      {/* Collapsed bar — always visible */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center gap-4 px-6 py-4 cursor-pointer hover:bg-surface/30 transition-colors"
        aria-expanded={isExpanded}
      >
        <span className="text-sm font-medium text-text-muted">Your progress</span>

        {/* Mini progress bar */}
        <div className="flex-1 bg-border/20 rounded-full h-2.5 overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${overall_pct}%` }}
            transition={{ duration: 1, ease: 'easeOut' }}
            className="h-full rounded-full bg-gradient-to-r from-accent via-success to-success"
          />
        </div>

        <span className={`text-sm font-bold ${pctColor}`}>{overall_pct}%</span>
        <span className="text-xs text-text-hint hidden sm:inline">·</span>
        <span className={`text-xs font-medium hidden sm:inline ${trackStatusColor}`}>{trackStatusText}</span>
        <span className="text-xs text-text-hint hidden sm:inline">·</span>
        <span className="text-xs text-text-hint hidden sm:inline">Est. {projected_completion_date}</span>

        <motion.svg
          animate={{ rotate: isExpanded ? 180 : 0 }}
          transition={{ duration: 0.2 }}
          width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
          className="shrink-0 text-text-hint"
          aria-hidden="true"
        >
          <polyline points="6 9 12 15 18 9" />
        </motion.svg>
      </button>

      {/* Expanded panel */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <div className="px-6 pb-6 pt-2 border-t border-border/30">
              {/* Metric cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
                <MetricCard label="Completed" value={`${completed_modules} / ${total_modules}`} sub="modules" />
                <MetricCard label="Current streak" value={streak_days} sub="days" />
                <MetricCard label={on_track ? 'Days ahead' : 'Days behind'} value={`${on_track ? '+' : ''}${days_ahead_or_behind}`} sub="days" color={trackStatusColor} />
                <MetricCard label="Est. completion" value={projected_completion_date} sub="" />
              </div>

              {/* Domain progress bars */}
              <div className="space-y-3 mb-5">
                <h4 className="text-xs font-semibold text-text-hint uppercase tracking-wider">Domain Progress</h4>
                {Object.entries(domain_progress).map(([domain, pct]) => {
                  const barColor = DOMAIN_BAR_COLORS[domain] || 'bg-gray-400';
                  const barTextColor = pct >= 70 ? 'text-success' : pct >= 30 ? 'text-accent' : 'text-primary';
                  return (
                    <div key={domain} className="flex items-center gap-3">
                      <span className="text-xs text-text-muted w-32 truncate shrink-0">{domain}</span>
                      <div className="flex-1 bg-border/20 rounded-full h-2 overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${pct}%` }}
                          transition={{ duration: 0.8, ease: 'easeOut' }}
                          className={`h-full rounded-full ${barColor}`}
                          style={{ opacity: 0.7 }}
                        />
                      </div>
                      <span className={`text-xs font-semibold w-10 text-right ${barTextColor}`}>{pct}%</span>
                    </div>
                  );
                })}
              </div>

              {/* Coach nudge */}
              {coach_nudge && (
                <p
                  className="text-sm italic text-text-muted leading-relaxed"
                  style={{ fontFamily: 'var(--font-display)', color: 'var(--color-primary)' }}
                >
                  "{coach_nudge}"
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function MetricCard({ label, value, sub, color = 'text-text-base' }) {
  return (
    <div className="bg-surface/50 rounded-xl p-3 text-center">
      <p className="text-[10px] font-semibold text-text-hint uppercase tracking-wider mb-1">{label}</p>
      <p className={`text-lg font-bold ${color}`} style={{ fontFamily: 'var(--font-display)' }}>{value}</p>
      {sub && <p className="text-[10px] text-text-hint">{sub}</p>}
    </div>
  );
}
