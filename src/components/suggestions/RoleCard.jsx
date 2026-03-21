import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const EFFORT_FLAMES = { low: 1, medium: 2, high: 3 };

const Flame = ({ filled }) => (
  <svg width="14" height="16" viewBox="0 0 14 16" aria-hidden="true">
    <path
      d="M7 0C7 0 3 4 3 8c0 2.2 1.8 4 4 4s4-1.8 4-4C11 4 7 0 7 0z"
      fill={filled ? '#EA580C' : '#FFD9B5'}
      stroke={filled ? '#C2410C' : '#FFD9B5'}
      strokeWidth="0.5"
    />
  </svg>
);

/**
 * @param {Object} props
 * @param {import('../../api/skillbridge').RoleSuggestion} props.role
 * @param {boolean} [props.isOriginal]
 */
export default function RoleCard({ role, isOriginal = false }) {
  const navigate = useNavigate();
  const scorePct = Math.round(role.match_score * 100);
  const arcLength = Math.PI * 70; // half-circle circumference for r=70
  const arcOffset = arcLength - (role.match_score * arcLength);

  const getScoreColor = (s) => {
    if (s >= 70) return '#15803D';
    if (s >= 40) return '#D97706';
    return '#EA580C';
  };
  const color = getScoreColor(scorePct);

  const trajectoryParts = role.growth_trajectory.split('→').map((s) => s.trim());

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.3 }}
      className={`bg-white/80 backdrop-blur-sm rounded-2xl p-6 border transition-all duration-300 hover:shadow-lg ${
        isOriginal ? 'border-primary/40 ring-2 ring-primary/10' : 'border-border/50 hover:border-primary/30'
      }`}
      style={{ boxShadow: 'var(--shadow-card)' }}
    >
      {isOriginal && (
        <div className="mb-3">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-primary bg-primary/10 px-2 py-0.5 rounded-full">
            Your original choice
          </span>
        </div>
      )}

      {/* Header: Title + Domain */}
      <div className="flex items-start justify-between gap-4 mb-4">
        <div className="flex-1 min-w-0">
          <h3
            className="text-lg font-semibold text-text-base mb-1 truncate"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {role.title}
          </h3>
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-surface text-text-muted border border-border/50">
            {role.domain}
          </span>
        </div>

        {/* Match Score Arc */}
        <div className="relative w-20 h-12 shrink-0">
          <svg width="80" height="48" viewBox="0 0 80 48">
            <path
              d="M 5 45 A 35 35 0 0 1 75 45"
              fill="none"
              stroke="#FFD9B5"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <motion.path
              d="M 5 45 A 35 35 0 0 1 75 45"
              fill="none"
              stroke={color}
              strokeWidth="5"
              strokeLinecap="round"
              strokeDasharray={arcLength}
              initial={{ strokeDashoffset: arcLength }}
              animate={{ strokeDashoffset: arcOffset }}
              transition={{ duration: 1, ease: 'easeOut', delay: 0.3 }}
            />
            <text
              x="40"
              y="42"
              textAnchor="middle"
              fill={color}
              fontSize="14"
              fontWeight="700"
              fontFamily="Lora, serif"
            >
              {scorePct}%
            </text>
          </svg>
        </div>
      </div>

      {/* Explanation */}
      <p className="text-sm text-text-muted leading-relaxed mb-4">
        {role.explanation}
      </p>

      {/* Skill lists */}
      <div className="space-y-3 mb-4">
        {/* Matching skills */}
        <div>
          <span className="text-[10px] font-semibold text-text-hint uppercase tracking-wider">You already have</span>
          <div className="flex flex-wrap gap-1.5 mt-1">
            {role.matching_skills.map((s) => (
              <span key={s} className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-success-bg text-success border border-success/20">
                {s}
              </span>
            ))}
          </div>
        </div>

        {/* Gap skills */}
        <div>
          <span className="text-[10px] font-semibold text-text-hint uppercase tracking-wider">You'd need to learn</span>
          <div className="flex flex-wrap gap-1.5 mt-1">
            {role.gap_skills.map((s) => (
              <span key={s} className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-accent/10 text-accent border border-accent/20">
                {s}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Effort + Salary row */}
      <div className="flex items-center justify-between mb-4 py-2 border-t border-b border-border/30">
        <div className="flex items-center gap-1.5">
          <span className="text-[10px] text-text-hint mr-1">Effort:</span>
          {Array.from({ length: 3 }).map((_, i) => (
            <Flame key={i} filled={i < EFFORT_FLAMES[role.upskilling_effort]} />
          ))}
          <span className="text-[10px] text-text-hint ml-1 capitalize">{role.upskilling_effort}</span>
        </div>
        <span className="text-xs font-semibold text-primary bg-primary/10 px-2 py-0.5 rounded-full">
          {role.avg_salary_inr}
        </span>
      </div>

      {/* Growth trajectory */}
      <div className="mb-4">
        <span className="text-[10px] font-semibold text-text-hint uppercase tracking-wider block mb-1.5">Growth Path</span>
        <div className="flex flex-wrap items-center gap-1">
          {trajectoryParts.map((part, i) => (
            <span key={i} className="flex items-center gap-1">
              <span className="text-xs text-text-muted">{part}</span>
              {i < trajectoryParts.length - 1 && (
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#A8A29E" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              )}
            </span>
          ))}
        </div>
      </div>

      {/* CTA */}
      <button
        onClick={() => navigate('/tracks')}
        className="w-full py-2.5 rounded-xl text-sm font-medium bg-primary/10 text-primary hover:bg-primary hover:text-white transition-all duration-300 cursor-pointer"
      >
        Build path for this role →
      </button>
    </motion.div>
  );
}
