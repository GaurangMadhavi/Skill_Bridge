import { motion } from 'framer-motion';
import ReasoningTrace from './ReasoningTrace';
import ResourcePanel from './ResourcePanel';
import ModuleStatusControl from '../progress/ModuleStatusControl';
import { FEATURES } from '../../api/skillbridge';

const DIFFICULTY_COLORS = {
  Foundational: 'bg-success-bg text-success border-success/20',
  Intermediate: 'bg-accent/10 text-accent border-accent/20',
  Advanced: 'bg-primary/10 text-primary border-primary/20',
};

const DOMAIN_COLORS = {
  Python: { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' },
  'Data Engineering': { bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200' },
  DevOps: { bg: 'bg-orange-50', text: 'text-orange-700', border: 'border-orange-200' },
  Communication: { bg: 'bg-teal-50', text: 'text-teal-700', border: 'border-teal-200' },
};

const DEFAULT_DOMAIN_COLOR = { bg: 'bg-surface', text: 'text-text-muted', border: 'border-border' };

/**
 * Individual learning module card for the pathway timeline.
 * @param {Object} props
 * @param {import('../../api/skillbridge').PathwayModule} props.module
 * @param {number} props.index
 */
export default function ModuleCard({ module, index }) {
  const domainStyle = DOMAIN_COLORS[module.domain] || DEFAULT_DOMAIN_COLOR;
  const difficultyStyle = DIFFICULTY_COLORS[module.difficulty] || DIFFICULTY_COLORS.Foundational;

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ delay: index * 0.08, duration: 0.5, ease: 'easeOut' }}
      className="relative pl-8 md:pl-12 pb-10 last:pb-0"
    >
      {/* Timeline dot */}
      <div className="absolute left-0 md:left-4 top-1 w-4 h-4 rounded-full bg-primary border-[3px] border-cream z-10" />

      {/* Parallel indicator */}
      {module.parallel && (
        <div className="absolute left-6 md:left-10 top-2 text-[9px] font-semibold text-primary bg-primary/10 px-1.5 py-0.5 rounded-full">
          ∥ Parallel
        </div>
      )}

      {/* Card */}
      <div
        className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-border/50 hover:border-primary/30 transition-all duration-300 hover:shadow-lg"
        style={{ boxShadow: 'var(--shadow-card)' }}
      >
        {/* Header */}
        <div className="flex flex-wrap items-start gap-3 mb-3">
          <div className="flex flex-wrap items-center gap-3 flex-1 min-w-0">
            <span className="text-xs font-semibold text-text-hint uppercase tracking-wider">
              Module {index + 1}
            </span>

            {/* Domain badge */}
            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium border ${domainStyle.bg} ${domainStyle.text} ${domainStyle.border}`}>
              {module.domain}
            </span>

            {/* Difficulty pill */}
            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium border ${difficultyStyle}`}>
              {module.difficulty}
            </span>

            {/* Duration */}
            <span className="inline-flex items-center gap-1 text-[10px] text-text-hint">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
              {module.duration_days} days
            </span>

            {/* Stretch badge */}
            {module.stretch && (
              <span className="px-2 py-0.5 rounded-full text-[9px] font-semibold bg-purple-50 text-purple-600 border border-purple-200">
                ★ Stretch goal
              </span>
            )}
          </div>

          {/* Status control */}
          {FEATURES.PROGRESS && (
            <ModuleStatusControl moduleId={module.id} />
          )}
        </div>

        {/* Title */}
        <h3
          className="text-base font-semibold text-text-base mb-2"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          {module.title}
        </h3>

        {/* Description */}
        <p className="text-sm text-text-muted leading-relaxed mb-1">
          {module.description}
        </p>

        {/* Prerequisites */}
        {module.prereqs && module.prereqs.length > 0 && (
          <p className="text-xs text-text-hint mt-2">
            <span className="font-medium">Prereqs:</span>{' '}
            {module.prereqs.join(', ')}
          </p>
        )}

        {/* Week range (if tracks data available) */}
        {module.week_start && (
          <p className="text-xs text-text-hint mt-1">
            <span className="font-medium">Weeks:</span> {module.week_start}–{module.week_end}
          </p>
        )}

        {/* Reasoning Trace */}
        <ReasoningTrace trace={module.reasoning_trace} />

        {/* Resource Panel */}
        {FEATURES.RESOURCES && (
          <ResourcePanel moduleId={module.id} skill={module.domain} domain={module.domain} />
        )}
      </div>
    </motion.div>
  );
}
