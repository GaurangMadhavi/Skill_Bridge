import { motion } from 'framer-motion';

/**
 * Shows extracted skills as colored tags.
 * @param {Object} props
 * @param {import('../../api/skillbridge').ParsedSkill[]} props.skills
 * @param {string} props.title
 * @param {'resume'|'jd'} props.type
 */
export default function ParsedPreview({ skills, title, type }) {
  if (!skills || skills.length === 0) return null;

  const levelColor = (level) => {
    switch (level) {
      case 'Advanced':
        return 'bg-success/10 text-success border-success/20';
      case 'Intermediate':
        return 'bg-accent/10 text-accent border-accent/20';
      case 'Beginner':
        return 'bg-primary/10 text-primary border-primary/20';
      default:
        return 'bg-surface text-text-muted border-border';
    }
  };

  return (
    <div className="mt-4">
      <h4
        className="text-sm font-medium text-text-muted mb-2"
        style={{ fontFamily: 'var(--font-display)' }}
      >
        {title}
      </h4>
      <div className="flex flex-wrap gap-2">
        {skills.map((skill, i) => (
          <motion.span
            key={skill.name}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.05 }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border ${levelColor(
              skill.level
            )}`}
          >
            {skill.name}
            <span className="opacity-60 text-[10px]">({skill.level})</span>
          </motion.span>
        ))}
      </div>
    </div>
  );
}
