import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { fetchModuleResources } from '../../api/skillbridge';

const SOURCE_ICONS = {
  video_course: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" />
      <polygon points="10,8 16,12 10,16" fill="currentColor" />
    </svg>
  ),
  book: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="4" y="3" width="16" height="18" rx="2" stroke="currentColor" strokeWidth="2" />
      <line x1="8" y1="3" x2="8" y2="21" stroke="currentColor" strokeWidth="2" />
    </svg>
  ),
  documentation: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" stroke="currentColor" strokeWidth="2" />
      <polyline points="14,2 14,8 20,8" stroke="currentColor" strokeWidth="2" />
    </svg>
  ),
  interactive: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <polygon points="12,2 22,8 22,16 12,22 2,16 2,8" stroke="currentColor" strokeWidth="2" />
    </svg>
  ),
  article: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="2" />
      <line x1="7" y1="8" x2="17" y2="8" stroke="currentColor" strokeWidth="2" />
      <line x1="7" y1="12" x2="14" y2="12" stroke="currentColor" strokeWidth="2" />
    </svg>
  ),
  youtube: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="2" y="4" width="20" height="16" rx="4" stroke="currentColor" strokeWidth="2" />
      <polygon points="10,8 16,12 10,16" fill="currentColor" />
    </svg>
  ),
};

const DIFFICULTY_RIBBON = {
  starter: { bg: 'bg-success', text: 'Starter' },
  intermediate: { bg: 'bg-accent', text: 'Intermediate' },
  portfolio: { bg: 'bg-primary', text: 'Portfolio' },
};

/**
 * Lazy-loaded resource panel for a module.
 * @param {Object} props
 * @param {string} props.moduleId
 * @param {string} props.skill
 * @param {string} props.domain
 */
export default function ResourcePanel({ moduleId, skill, domain }) {
  const [isOpen, setIsOpen] = useState(false);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen && !data) {
      setLoading(true);
      fetchModuleResources(moduleId, skill, 'beginner', domain, '')
        .then(setData)
        .catch(console.error)
        .finally(() => setLoading(false));
    }
  }, [isOpen, data, moduleId, skill, domain]);

  return (
    <div className="mt-2">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-accent hover:text-accent transition-colors cursor-pointer"
        aria-expanded={isOpen}
      >
        <motion.span animate={{ rotate: isOpen ? 45 : 0 }} transition={{ duration: 0.2 }} className="text-base leading-none">+</motion.span>
        {isOpen ? 'Hide resources' : 'Resources & projects'}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            {loading ? (
              <div className="mt-3 p-4 bg-surface/80 rounded-xl border border-border/50 space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-4 bg-border/30 rounded animate-pulse" style={{ width: `${60 + i * 10}%` }} />
                ))}
              </div>
            ) : data ? (
              <div className="mt-3 p-4 bg-surface/60 rounded-xl border border-border/50">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Resources list */}
                  <div>
                    <h4 className="text-xs font-semibold text-text-hint uppercase tracking-wider mb-3">Resources</h4>
                    <div className="space-y-2">
                      {data.resources.map((r, i) => (
                        <a
                          key={i}
                          href={r.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-3 p-2 rounded-lg hover:bg-white/50 transition-colors group no-underline"
                        >
                          <span className={`${r.is_free ? 'text-success' : 'text-accent'}`}>
                            {SOURCE_ICONS[r.source_type] || SOURCE_ICONS.article}
                          </span>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm text-text-base font-medium truncate group-hover:text-primary transition-colors">{r.title}</p>
                            <p className="text-[10px] text-text-hint">
                              {r.source} {r.duration_hours ? `· ${r.duration_hours}h` : ''}
                            </p>
                          </div>
                          <span className={`shrink-0 text-[9px] font-semibold uppercase px-1.5 py-0.5 rounded ${r.is_free ? 'bg-success-bg text-success' : 'bg-accent/10 text-accent'}`}>
                            {r.is_free ? 'Free' : 'Paid'}
                          </span>
                        </a>
                      ))}
                    </div>
                  </div>

                  {/* Project ideas */}
                  <div>
                    <h4 className="text-xs font-semibold text-text-hint uppercase tracking-wider mb-3">Project Ideas</h4>
                    <div className="space-y-3">
                      {data.projects.map((p, i) => {
                        const ribbon = DIFFICULTY_RIBBON[p.difficulty] || DIFFICULTY_RIBBON.starter;
                        return (
                          <div key={i} className="relative bg-white/60 rounded-lg p-3 border border-border/30 overflow-hidden">
                            <div className={`absolute top-0 left-0 w-1 h-full ${ribbon.bg}`} />
                            <div className="pl-2">
                              <div className="flex items-center gap-2 mb-1">
                                <span className={`text-[9px] font-semibold uppercase px-1.5 py-0.5 rounded-full text-white ${ribbon.bg}`}>
                                  {ribbon.text}
                                </span>
                                <span className="text-[10px] text-text-hint">{p.estimated_days}d · {p.tech_stack.join(', ')}</span>
                              </div>
                              <p className="text-sm font-medium text-text-base mb-1">{p.title}</p>
                              <p className="text-xs text-text-muted leading-relaxed">{p.description}</p>
                              <div className="flex flex-wrap gap-1 mt-2">
                                {p.what_it_demonstrates.map((d, j) => (
                                  <span key={j} className="text-[9px] px-1.5 py-0.5 rounded-full bg-surface text-text-hint border border-border/30">{d}</span>
                                ))}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Curator note */}
                {data.curator_note && (
                  <p className="mt-4 text-xs italic text-text-hint leading-relaxed border-t border-border/30 pt-3" style={{ fontFamily: 'var(--font-display)' }}>
                    "{data.curator_note}"
                  </p>
                )}
              </div>
            ) : null}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
