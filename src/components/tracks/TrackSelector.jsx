import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import useSkillBridgeStore from '../../store/useSkillBridgeStore';

const DOMAIN_COLORS_HEX = {
  Python: '#3b82f6',
  'Data Engineering': '#8b5cf6',
  DevOps: '#f97316',
  Communication: '#14b8a6',
};

const TRACK_META = {
  simple: {
    name: 'Scenic Route',
    emoji: '🌿',
    description: 'One concept at a time, lots of practice, gentle pace.',
    bullets: ['Linear progression — no multitasking', 'Extra practice time built in', 'Foundational modules before any advanced content'],
    cardClass: 'border-success/30 hover:border-success/60',
    accentColor: 'text-success',
    bgAccent: 'bg-success/5',
  },
  medium: {
    name: 'Steady Climb',
    emoji: '⛰️',
    description: 'Balanced mix, standard corporate onboarding pace.',
    bullets: ['Balanced prerequisite chains', 'Mix of foundational and intermediate', 'Standard time estimates — sustainable pace'],
    cardClass: 'border-accent/30 hover:border-accent/60',
    accentColor: 'text-accent',
    bgAccent: 'bg-accent/5',
  },
  hard: {
    name: 'Full Sprint',
    emoji: '🚀',
    description: 'Parallel learning, assumes self-discipline, minimal hand-holding.',
    bullets: ['Parallel modules — learn multiple skills simultaneously', 'Compressed timelines, skip foundational if able', 'Includes stretch goals beyond JD requirements'],
    cardClass: 'border-primary/30 hover:border-primary/60',
    accentColor: 'text-primary',
    bgAccent: 'bg-primary/5',
  },
};

/**
 * Track selector with three cards and comparison Gantt strip.
 */
export default function TrackSelector({ onSelect }) {
  const navigate = useNavigate();
  const { allTracks, setSelectedTrack, setPathwayData } = useSkillBridgeStore();

  const tracks = useMemo(() => {
    if (!allTracks) return [];
    return ['simple', 'medium', 'hard'].map((key) => ({
      key,
      modules: allTracks[key],
      timeline: allTracks[`${key}_timeline`],
      ...TRACK_META[key],
    }));
  }, [allTracks]);

  const handleSelect = (trackKey) => {
    if (onSelect) {
      onSelect(trackKey);
    } else {
      // Fallback to original logic
      setSelectedTrack(trackKey);
      setPathwayData({ modules: allTracks[trackKey] });
      navigate('/pathway');
    }
  };

  // Compute max weeks for Gantt scaling
  const maxWeeks = Math.max(...tracks.map((t) => t.timeline?.total_weeks || 1));

  return (
    <div>
      {/* Track Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        {tracks.map((track, i) => (
          <motion.div
            key={track.key}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1, duration: 0.5 }}
            whileHover={{ y: -4 }}
            className={`bg-white/80 backdrop-blur-sm rounded-2xl p-6 border-2 transition-all duration-300 cursor-pointer ${track.cardClass} ${track.bgAccent}`}
            style={{ boxShadow: 'var(--shadow-card)' }}
            onClick={() => handleSelect(track.key)}
            role="button"
            tabIndex={0}
            aria-label={`Select ${track.name} track`}
            onKeyDown={(e) => { if (e.key === 'Enter') handleSelect(track.key); }}
          >
            {/* Emoji + Name */}
            <div className="text-center mb-4">
              <span className="text-3xl block mb-2">{track.emoji}</span>
              <h3 className={`text-xl font-semibold ${track.accentColor}`} style={{ fontFamily: 'var(--font-display)' }}>
                {track.name}
              </h3>
              <p className="text-xs text-text-muted mt-1">{track.description}</p>
            </div>

            {/* Big number: weeks */}
            <div className="text-center mb-4">
              <span className={`text-4xl font-bold ${track.accentColor}`} style={{ fontFamily: 'var(--font-display)' }}>
                {track.timeline?.total_weeks}
              </span>
              <span className="text-sm text-text-muted block">weeks</span>
            </div>

            {/* Stats row */}
            <div className="flex items-center justify-center gap-4 mb-4 text-xs text-text-muted">
              <span>{track.timeline?.total_modules} modules</span>
              <span>·</span>
              <span>{track.timeline?.parallel_modules} parallel</span>
            </div>

            {/* Bullets */}
            <ul className="space-y-2 mb-6">
              {track.bullets.map((b, j) => (
                <li key={j} className="flex items-start gap-2 text-xs text-text-muted">
                  <span className={`mt-0.5 w-1.5 h-1.5 rounded-full shrink-0 ${track.accentColor === 'text-success' ? 'bg-success' : track.accentColor === 'text-accent' ? 'bg-accent' : 'bg-primary'}`} />
                  {b}
                </li>
              ))}
            </ul>

            {/* Domain timeline bar */}
            <div className="mb-4">
              <div className="flex gap-0.5 h-3 rounded-full overflow-hidden bg-border/20">
                {track.modules.map((mod, j) => {
                  const color = DOMAIN_COLORS_HEX[mod.domain] || '#A8A29E';
                  const width = (mod.duration_days / (track.timeline?.total_weeks * 5 || 1)) * 100;
                  return (
                    <div
                      key={j}
                      className="h-full rounded-sm"
                      style={{ backgroundColor: color, width: `${Math.max(width, 3)}%`, opacity: 0.7 }}
                      title={`${mod.title} (${mod.duration_days}d)`}
                    />
                  );
                })}
              </div>
            </div>

            {/* CTA */}
            <button className={`w-full py-2.5 rounded-xl text-sm font-medium transition-all ${
              track.accentColor === 'text-success' ? 'bg-success/10 text-success hover:bg-success hover:text-white'
              : track.accentColor === 'text-accent' ? 'bg-accent/10 text-accent hover:bg-accent hover:text-white'
              : 'bg-primary/10 text-primary hover:bg-primary hover:text-white'
            }`}>
              Choose this path
            </button>
          </motion.div>
        ))}
      </div>

      {/* Gantt Comparison Strip */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-white/70 rounded-2xl p-6 border border-border/50"
        style={{ boxShadow: 'var(--shadow-card)' }}
      >
        <h3 className="text-sm font-semibold text-text-muted uppercase tracking-wider mb-4" style={{ fontFamily: 'var(--font-display)' }}>
          Timeline Comparison
        </h3>

        <div className="space-y-4">
          {tracks.map((track) => (
            <div key={track.key} className="flex items-center gap-3">
              <span className="w-20 text-xs font-medium text-text-muted shrink-0 text-right">
                {track.name}
              </span>
              <div className="flex-1 relative h-7 bg-border/10 rounded-full overflow-hidden">
                <div className="flex h-full items-center gap-px px-1">
                  {track.modules.map((mod, j) => {
                    const color = DOMAIN_COLORS_HEX[mod.domain] || '#A8A29E';
                    const widthPct = ((mod.duration_days / 5) / maxWeeks) * 100;
                    return (
                      <motion.div
                        key={j}
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.max(widthPct, 2)}%` }}
                        transition={{ delay: 0.5 + j * 0.05, duration: 0.4 }}
                        className="h-4 rounded-sm relative group"
                        style={{ backgroundColor: color, opacity: mod.stretch ? 0.5 : 0.8 }}
                        title={mod.title}
                      >
                        {mod.parallel && (
                          <div className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-primary border border-white" title="Parallel" />
                        )}
                      </motion.div>
                    );
                  })}
                </div>
              </div>
              <span className="w-16 text-xs font-bold text-text-base shrink-0">
                {track.timeline?.total_weeks}w
              </span>
            </div>
          ))}
        </div>

        {/* Legend */}
        <div className="flex flex-wrap gap-3 mt-4 pt-3 border-t border-border/30">
          {Object.entries(DOMAIN_COLORS_HEX).map(([domain, color]) => (
            <div key={domain} className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: color, opacity: 0.7 }} />
              <span className="text-[10px] text-text-hint">{domain}</span>
            </div>
          ))}
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-primary border border-white" />
            <span className="text-[10px] text-text-hint">Parallel</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
