import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import useSkillBridgeStore from '../store/useSkillBridgeStore';
import GapSummary from '../components/gap/GapSummary';
import SkillRadar from '../components/gap/SkillRadar';
import { generateAllTracks, suggestRoles, FEATURES } from '../api/skillbridge';

const SEVERITY_CONFIG = {
  Critical: { bg: 'bg-primary/10', text: 'text-primary', border: 'border-primary/20', icon: '⚠', label: 'Critical' },
  High: { bg: 'bg-accent/10', text: 'text-accent', border: 'border-accent/20', icon: '▲', label: 'High' },
  Medium: { bg: 'bg-amber-100', text: 'text-amber-700', border: 'border-amber-200', icon: '●', label: 'Medium' },
  Low: { bg: 'bg-success-bg', text: 'text-success', border: 'border-success/20', icon: '○', label: 'Low' },
};

const LEVEL_COLORS = {
  Advanced: 'bg-success/10 text-success border-success/20',
  Intermediate: 'bg-accent/10 text-accent border-accent/20',
  Beginner: 'bg-primary/10 text-primary border-primary/20',
};

export default function GapAnalysisPage() {
  const navigate = useNavigate();
  const {
    skillsResume, skillsJd, gaps, readinessScore,
    setPathwayData, setLoading, setAllTracks,
    setSuggestedRoles,
  } = useSkillBridgeStore();

  const handleBuildPathway = async () => {
    try {
      if (FEATURES.TRACK_SELECTOR) {
        setLoading(true, 'Generating learning tracks...');
        const tracks = await generateAllTracks(gaps, {});
        setAllTracks(tracks);
        // Also set medium as default modules for backward compat
        setPathwayData({ modules: tracks.medium });
        setLoading(false);
        navigate('/tracks');
      } else {
        setLoading(true, 'Generating your learning pathway...');
        const { generatePathway } = await import('../api/skillbridge');
        const result = await generatePathway(gaps, {});
        setPathwayData(result);
        setLoading(false);
        navigate('/pathway');
      }
    } catch (err) {
      console.error('Pathway generation failed:', err);
      setLoading(false);
    }
  };

  const handleExploreAlternatives = async () => {
    try {
      setLoading(true, 'Finding alternative roles...');
      const result = await suggestRoles(skillsResume, 'Data Engineer');
      setSuggestedRoles(result.suggestions, result.current_role_score);
      setLoading(false);
      navigate('/suggestions');
    } catch (err) {
      console.error('Role suggestion failed:', err);
      setLoading(false);
    }
  };

  const getSkillColor = (skillName) => {
    const gap = gaps.find((g) => g.skill === skillName);
    if (!gap) return 'bg-success/10 text-success border-success/20';
    if (gap.priority === 'Critical' || gap.priority === 'High')
      return 'bg-primary/10 text-primary border-primary/20';
    return 'bg-accent/10 text-accent border-accent/20';
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12"
    >
      {/* Readiness Score Hero */}
      <div className="mb-12">
        <GapSummary score={readinessScore ?? 0} gapCount={gaps.length} />
      </div>

      {/* Two-column skill comparison */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white/70 rounded-2xl p-6 border border-border/50"
          style={{ boxShadow: 'var(--shadow-card)' }}
        >
          <h3 className="text-lg font-semibold text-text-base mb-4 flex items-center gap-2" style={{ fontFamily: 'var(--font-display)' }}>
            <span className="w-2.5 h-2.5 rounded-full bg-success" aria-hidden="true" />
            What you bring
          </h3>
          <div className="flex flex-wrap gap-2">
            {skillsResume.map((skill) => (
              <span key={skill.name} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-success-bg text-success border border-success/20">
                {skill.name}
                <span className="opacity-60 text-[10px]">{skill.level}</span>
              </span>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white/70 rounded-2xl p-6 border border-border/50"
          style={{ boxShadow: 'var(--shadow-card)' }}
        >
          <h3 className="text-lg font-semibold text-text-base mb-4 flex items-center gap-2" style={{ fontFamily: 'var(--font-display)' }}>
            <span className="w-2.5 h-2.5 rounded-full bg-primary" aria-hidden="true" />
            What the role needs
          </h3>
          <div className="flex flex-wrap gap-2">
            {skillsJd.map((skill) => (
              <span key={skill.name} className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border ${getSkillColor(skill.name)}`}>
                {skill.name}
                <span className="opacity-60 text-[10px]">{skill.level}</span>
              </span>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Skill Radar Chart */}
      <div className="mb-12">
        <SkillRadar skillsResume={skillsResume} skillsJd={skillsJd} />
      </div>

      {/* Gap Priority List */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay: 0.2 }}
        className="bg-white/70 rounded-2xl p-6 border border-border/50 mb-12"
        style={{ boxShadow: 'var(--shadow-card)' }}
      >
        <h3 className="text-lg font-semibold text-text-base mb-4" style={{ fontFamily: 'var(--font-display)' }}>
          Gap Priority Breakdown
        </h3>
        <div className="hidden sm:grid grid-cols-4 gap-4 px-4 py-2 text-xs font-medium text-text-hint uppercase tracking-wider border-b border-border/50 mb-2">
          <span>Skill</span><span>Current</span><span>Required</span><span>Severity</span>
        </div>
        <div className="space-y-1">
          {[...gaps]
            .sort((a, b) => {
              const order = { Critical: 0, High: 1, Medium: 2, Low: 3 };
              return (order[a.priority] ?? 4) - (order[b.priority] ?? 4);
            })
            .map((gap, i) => {
              const config = SEVERITY_CONFIG[gap.priority] || SEVERITY_CONFIG.Medium;
              return (
                <motion.div
                  key={gap.skill}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="grid grid-cols-1 sm:grid-cols-4 gap-2 sm:gap-4 px-4 py-3 rounded-lg hover:bg-surface/50 transition-colors"
                >
                  <span className="text-sm font-medium text-text-base">{gap.skill}</span>
                  <span className={`inline-flex w-fit items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${LEVEL_COLORS[gap.current_level] || ''}`}>{gap.current_level}</span>
                  <span className={`inline-flex w-fit items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${LEVEL_COLORS[gap.required_level] || ''}`}>{gap.required_level}</span>
                  <span className={`inline-flex w-fit items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium border ${config.bg} ${config.text} ${config.border}`}>
                    <span aria-hidden="true">{config.icon}</span>{config.label}
                  </span>
                </motion.div>
              );
            })}
        </div>
      </motion.div>

      {/* Split Decision CTA */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="bg-white/70 rounded-2xl p-8 border border-border/50 text-center"
        style={{ boxShadow: 'var(--shadow-card)' }}
      >
        <h3
          className="text-xl font-semibold text-text-base mb-2"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          You could go two ways from here
        </h3>
        <p className="text-sm text-text-muted mb-6">
          Stay focused on your target role, or explore other roles that match your skills.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            id="btn-stay-on-track"
            onClick={handleBuildPathway}
            className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-white rounded-xl text-sm font-medium shadow-lg hover:bg-primary-dark hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 cursor-pointer"
          >
            {FEATURES.TRACK_SELECTOR ? 'Choose my pace' : 'Build my learning path'}
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </button>

          {FEATURES.ROLE_SUGGESTIONS && (
            <button
              id="btn-explore-alternatives"
              onClick={handleExploreAlternatives}
              className="inline-flex items-center gap-2 px-6 py-3 bg-white text-primary border-2 border-primary/30 rounded-xl text-sm font-medium hover:bg-primary/5 hover:border-primary/60 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 cursor-pointer"
            >
              Explore alternative roles
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" />
              </svg>
            </button>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
