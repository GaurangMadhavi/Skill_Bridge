import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * Expandable reasoning trace panel.
 * @param {Object} props
 * @param {string} props.trace - The reasoning_trace string from the API
 */
export default function ReasoningTrace({ trace }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="mt-3">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:text-primary-dark transition-colors cursor-pointer"
        aria-expanded={isOpen}
        aria-label={isOpen ? 'Hide reasoning' : 'Show reasoning'}
      >
        <motion.span
          animate={{ rotate: isOpen ? 45 : 0 }}
          transition={{ duration: 0.2 }}
          className="text-base leading-none"
        >
          +
        </motion.span>
        {isOpen ? 'Hide reasoning' : 'Why this module?'}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
            <div className="mt-3 p-4 bg-surface/80 rounded-xl border border-border/50">
              <div className="flex items-start gap-2 mb-2">
                <span className="text-xs font-semibold text-text-muted uppercase tracking-wider">
                  Why this module?
                </span>
              </div>
              <div className="w-8 h-px bg-border mb-3" aria-hidden="true" />
              <p
                className="text-sm text-text-base leading-relaxed"
                style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', lineHeight: '1.7' }}
              >
                {trace}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
