import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useSkillBridgeStore from '../../store/useSkillBridgeStore';
import { updateModuleStatus as apiUpdateStatus } from '../../api/skillbridge';

const STATUS_OPTIONS = [
  { value: 'not_started', label: 'Not started', icon: '○', color: 'text-text-hint' },
  { value: 'in_progress', label: 'In progress', icon: '●', color: 'text-accent' },
  { value: 'completed', label: 'Completed', icon: '✓', color: 'text-success' },
];

/**
 * Module status dropdown + confetti + self-rating widget.
 * @param {Object} props
 * @param {string} props.moduleId
 */
export default function ModuleStatusControl({ moduleId }) {
  const { getModuleStatus, updateModuleStatus, setProgressSummary, moduleStatuses } = useSkillBridgeStore();
  const currentStatus = getModuleStatus(moduleId);
  const selfRating = moduleStatuses[moduleId]?.self_rating || null;

  const [isOpen, setIsOpen] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [showRating, setShowRating] = useState(false);
  const [hoveredRating, setHoveredRating] = useState(0);

  const currentOption = STATUS_OPTIONS.find((o) => o.value === currentStatus) || STATUS_OPTIONS[0];

  const handleStatusChange = useCallback(async (newStatus) => {
    setIsOpen(false);

    // Optimistic update
    updateModuleStatus(moduleId, newStatus);

    if (newStatus === 'completed') {
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 800);
      setShowRating(true);
    } else {
      setShowRating(false);
    }

    // API call
    try {
      const summary = await apiUpdateStatus('local-user', 'pathway-1', moduleId, newStatus);
      setProgressSummary(summary);
    } catch (err) {
      console.error('Failed to update module status:', err);
    }
  }, [moduleId, updateModuleStatus, setProgressSummary]);

  const handleRating = useCallback(async (rating) => {
    updateModuleStatus(moduleId, 'completed', rating);
    try {
      const summary = await apiUpdateStatus('local-user', 'pathway-1', moduleId, 'completed', rating);
      setProgressSummary(summary);
    } catch (err) {
      console.error('Failed to save rating:', err);
    }
  }, [moduleId, updateModuleStatus, setProgressSummary]);

  return (
    <div className="relative">
      {/* Status button */}
      <button
        onClick={(e) => { e.stopPropagation(); setIsOpen(!isOpen); }}
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border transition-all cursor-pointer ${
          currentStatus === 'completed'
            ? 'bg-success-bg text-success border-success/20'
            : currentStatus === 'in_progress'
            ? 'bg-accent/10 text-accent border-accent/20'
            : 'bg-surface text-text-hint border-border/50 hover:border-primary/30'
        }`}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        <span>{currentOption.icon}</span>
        <span className="hidden sm:inline">{currentOption.label}</span>
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      {/* Dropdown */}
      <AnimatePresence>
        {isOpen && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
            <motion.div
              initial={{ opacity: 0, y: -4, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -4, scale: 0.95 }}
              transition={{ duration: 0.15 }}
              className="absolute top-full right-0 mt-1 bg-white rounded-lg shadow-lg border border-border/50 z-50 overflow-hidden min-w-[140px]"
              role="listbox"
            >
              {STATUS_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  onClick={(e) => { e.stopPropagation(); handleStatusChange(opt.value); }}
                  className={`w-full flex items-center gap-2 px-3 py-2 text-xs hover:bg-surface/50 transition-colors cursor-pointer ${
                    opt.value === currentStatus ? 'bg-surface/80 font-semibold' : ''
                  }`}
                  role="option"
                  aria-selected={opt.value === currentStatus}
                >
                  <span className={opt.color}>{opt.icon}</span>
                  {opt.label}
                </button>
              ))}
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Confetti burst */}
      <AnimatePresence>
        {showConfetti && (
          <div className="absolute inset-0 pointer-events-none z-50 overflow-visible">
            {Array.from({ length: 8 }).map((_, i) => (
              <motion.div
                key={i}
                initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
                animate={{
                  x: (Math.random() - 0.5) * 80,
                  y: (Math.random() - 0.5) * 80 - 20,
                  opacity: 0,
                  scale: 0,
                }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
                className="absolute top-1/2 left-1/2 w-2 h-2 rounded-sm"
                style={{
                  backgroundColor: ['#D95D0F', '#D97706', '#15803D', '#3b82f6', '#8b5cf6', '#14b8a6', '#f97316', '#ef4444'][i],
                }}
              />
            ))}
          </div>
        )}
      </AnimatePresence>

      {/* Self-rating widget */}
      <AnimatePresence>
        {showRating && currentStatus === 'completed' && !selfRating && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="absolute top-full right-0 mt-2 bg-white rounded-lg shadow-lg border border-border/50 z-50 p-3 min-w-[180px]"
          >
            <p className="text-[10px] font-semibold text-text-hint uppercase tracking-wider mb-2">How confident do you feel?</p>
            <div className="flex items-center justify-center gap-2">
              {[1, 2, 3, 4, 5].map((r) => (
                <button
                  key={r}
                  onClick={(e) => { e.stopPropagation(); handleRating(r); setShowRating(false); }}
                  onMouseEnter={() => setHoveredRating(r)}
                  onMouseLeave={() => setHoveredRating(0)}
                  className="cursor-pointer transition-transform hover:scale-125"
                  aria-label={`Rate ${r} out of 5`}
                >
                  <div className={`w-5 h-5 rounded-full border-2 transition-colors ${
                    r <= (hoveredRating || 0)
                      ? 'bg-accent border-accent'
                      : 'bg-transparent border-border/50'
                  }`} />
                </button>
              ))}
            </div>
            <div className="flex justify-between mt-1">
              <span className="text-[9px] text-text-hint">Not confident</span>
              <span className="text-[9px] text-text-hint">Very confident</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Show existing rating */}
      {selfRating && currentStatus === 'completed' && (
        <div className="flex items-center gap-0.5 mt-1">
          {[1, 2, 3, 4, 5].map((r) => (
            <div key={r} className={`w-2 h-2 rounded-full ${r <= selfRating ? 'bg-accent' : 'bg-border/30'}`} />
          ))}
        </div>
      )}
    </div>
  );
}
